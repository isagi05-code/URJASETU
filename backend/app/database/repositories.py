import uuid
from datetime import datetime
from typing import Dict, List, Optional, Any
from .connection import get_connection


class FeederRepository:
    @staticmethod
    def get_all() -> List[Dict[str, Any]]:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT 
                f.feeder_id, f.feeder_code, f.village_id, f.name, f.feeder_type,
                f.demand_mw, f.criticality, f.min_supply_mw, f.status, f.is_critical,
                v.name AS village_name, v.district, v.population,
                v.has_primary_health_center, v.has_water_treatment,
                COALESCE(SUM(o.duration_minutes), 0) AS total_outage_minutes,
                COUNT(o.outage_id) AS total_outage_count
            FROM feeders f
            JOIN villages v ON f.village_id = v.village_id
            LEFT JOIN outage_history o ON f.feeder_id = o.feeder_id
            GROUP BY f.feeder_id
            ORDER BY f.criticality DESC, f.feeder_id ASC
            """
        )
        rows = cursor.fetchall()
        conn.close()
        return rows

    @staticmethod
    def get_by_id(feeder_id: str) -> Optional[Dict[str, Any]]:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT 
                f.*, v.name AS village_name, v.district, v.population,
                v.has_primary_health_center, v.has_water_treatment
            FROM feeders f
            JOIN villages v ON f.village_id = v.village_id
            WHERE f.feeder_id = ?
            """,
            (feeder_id,)
        )
        row = cursor.fetchone()
        conn.close()
        return row

    @staticmethod
    def update_status(feeder_id: str, status: str) -> bool:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("UPDATE feeders SET status = ? WHERE feeder_id = ?", (status, feeder_id))
        conn.commit()
        updated = cursor.rowcount > 0
        conn.close()
        return updated


class VillageRepository:
    @staticmethod
    def get_all() -> List[Dict[str, Any]]:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM villages ORDER BY population DESC")
        rows = cursor.fetchall()
        conn.close()
        return rows


class OutageRepository:
    @staticmethod
    def get_history(limit: int = 100, feeder_id: Optional[str] = None) -> List[Dict[str, Any]]:
        conn = get_connection()
        cursor = conn.cursor()
        if feeder_id:
            cursor.execute(
                """
                SELECT o.*, f.name AS feeder_name, f.feeder_type, v.name AS village_name
                FROM outage_history o
                JOIN feeders f ON o.feeder_id = f.feeder_id
                JOIN villages v ON f.village_id = v.village_id
                WHERE o.feeder_id = ?
                ORDER BY o.start_time DESC
                LIMIT ?
                """,
                (feeder_id, limit)
            )
        else:
            cursor.execute(
                """
                SELECT o.*, f.name AS feeder_name, f.feeder_type, v.name AS village_name
                FROM outage_history o
                JOIN feeders f ON o.feeder_id = f.feeder_id
                JOIN villages v ON f.village_id = v.village_id
                ORDER BY o.start_time DESC
                LIMIT ?
                """,
                (limit,)
            )
        rows = cursor.fetchall()
        conn.close()
        return rows

    @staticmethod
    def get_feeder_burden_summary() -> Dict[str, Dict[str, Any]]:
        """Calculates accumulated outage minutes and count per feeder."""
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT 
                feeder_id, 
                COALESCE(SUM(duration_minutes), 0) AS total_outage_minutes,
                COUNT(outage_id) AS total_outage_count
            FROM outage_history
            GROUP BY feeder_id
            """
        )
        rows = cursor.fetchall()
        conn.close()
        return {r["feeder_id"]: {"total_minutes": r["total_outage_minutes"], "count": r["total_outage_count"]} for r in rows}


class SupplyRepository:
    @staticmethod
    def get_latest() -> Dict[str, Any]:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT * FROM supply_readings
            ORDER BY timestamp DESC
            LIMIT 1
            """
        )
        row = cursor.fetchone()
        conn.close()
        if not row:
            return {
                "available_supply_mw": 15.0,
                "total_demand_mw": 25.2,
                "shortage_mw": 10.2,
                "drought_index": 0.65,
                "grid_frequency_hz": 49.9,
                "timestamp": datetime.now().isoformat()
            }
        return row

    @staticmethod
    def create_reading(available_supply_mw: float, total_demand_mw: float, drought_index: float = 0.0, frequency_hz: float = 50.0) -> Dict[str, Any]:
        shortage_mw = max(0.0, total_demand_mw - available_supply_mw)
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO supply_readings (available_supply_mw, total_demand_mw, shortage_mw, drought_index, grid_frequency_hz)
            VALUES (?, ?, ?, ?, ?)
            """,
            (available_supply_mw, total_demand_mw, shortage_mw, drought_index, frequency_hz)
        )
        conn.commit()
        reading_id = cursor.lastrowid
        cursor.execute("SELECT * FROM supply_readings WHERE reading_id = ?", (reading_id,))
        row = cursor.fetchone()
        conn.close()
        return row


class AllocationRepository:
    @staticmethod
    def save_run(
        result_id: str,
        available_supply_mw: float,
        total_demand_mw: float,
        shortage_mw: float,
        unserved_mw: float,
        fairness_index: float,
        critical_protected_count: int,
        critical_at_risk_count: int,
        algorithm_used: str,
        feeder_allocations: List[Dict[str, Any]],
        operator_notes: str = ""
    ) -> str:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO allocation_results 
            (result_id, available_supply_mw, total_demand_mw, shortage_mw, unserved_mw, fairness_index,
             critical_protected_count, critical_at_risk_count, approval_status, operator_notes, algorithm_used)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?, ?)
            """,
            (
                result_id, available_supply_mw, total_demand_mw, shortage_mw, unserved_mw,
                fairness_index, critical_protected_count, critical_at_risk_count,
                operator_notes, algorithm_used
            )
        )

        for fa in feeder_allocations:
            cursor.execute(
                """
                INSERT INTO feeder_allocations
                (result_id, feeder_id, requested_mw, allocated_mw, curtailed_mw, is_shed, priority_score, fairness_penalty, decision_reason)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    result_id, fa["feeder_id"], fa["requested_mw"], fa["allocated_mw"],
                    fa["curtailed_mw"], 1 if fa["is_shed"] else 0, fa["priority_score"],
                    fa.get("fairness_penalty", 0.0), fa["decision_reason"]
                )
            )

        # Log audit record
        cursor.execute(
            """
            INSERT INTO audit_logs (result_id, action, operator_name, details)
            VALUES (?, 'GENERATED', 'SYSTEM_OPTIMIZER', ?)
            """,
            (result_id, f"Generated allocation plan with shortage of {shortage_mw:.2f} MW.")
        )

        conn.commit()
        conn.close()
        return result_id

    @staticmethod
    def get_by_id(result_id: str) -> Optional[Dict[str, Any]]:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM allocation_results WHERE result_id = ?", (result_id,))
        result = cursor.fetchone()
        if not result:
            conn.close()
            return None

        cursor.execute(
            """
            SELECT 
                fa.*, f.name AS feeder_name, f.feeder_code, f.feeder_type, f.min_supply_mw, f.is_critical,
                v.name AS village_name, v.district, v.population
            FROM feeder_allocations fa
            JOIN feeders f ON fa.feeder_id = f.feeder_id
            JOIN villages v ON f.village_id = v.village_id
            WHERE fa.result_id = ?
            ORDER BY fa.priority_score DESC
            """,
            (result_id,)
        )
        allocations = cursor.fetchall()
        result["allocations"] = allocations
        conn.close()
        return result

    @staticmethod
    def update_status(result_id: str, status: str, operator_name: str, notes: str = "") -> bool:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE allocation_results SET approval_status = ?, operator_notes = ? WHERE result_id = ?",
            (status, notes, result_id)
        )
        cursor.execute(
            """
            INSERT INTO audit_logs (result_id, action, operator_name, details)
            VALUES (?, ?, ?, ?)
            """,
            (result_id, status, operator_name, notes)
        )
        conn.commit()
        updated = cursor.rowcount > 0
        conn.close()
        return updated

    @staticmethod
    def get_recent(limit: int = 15) -> List[Dict[str, Any]]:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT * FROM allocation_results
            ORDER BY timestamp DESC
            LIMIT ?
            """,
            (limit,)
        )
        rows = cursor.fetchall()
        conn.close()
        return rows


class AuditRepository:
    @staticmethod
    def get_logs(limit: int = 50) -> List[Dict[str, Any]]:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT ?", (limit,))
        rows = cursor.fetchall()
        conn.close()
        return rows

    @staticmethod
    def log(action: str, operator_name: str, details: str, result_id: Optional[str] = None):
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO audit_logs (result_id, action, operator_name, details)
            VALUES (?, ?, ?, ?)
            """,
            (result_id, action, operator_name, details)
        )
        conn.commit()
        conn.close()
