import random
import time
import threading

from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone


def check_backup(backup):
    start_time = time.perf_counter()

    thread_name = threading.current_thread().name

    print(
        f"[{thread_name}] Iniciando verificação: {backup.name}",
        flush=True
    )

    # Simula o tempo de resposta de um servidor de backup
    time.sleep(3)

    status = random.choices(
        ["Success", "Failed", "Warning"],
        weights=[75, 15, 10],
        k=1
    )[0]

    duration = round(
        time.perf_counter() - start_time,
        2
    )

    print(
        f"[{thread_name}] Finalizado: {backup.name} - {status}",
        flush=True
    )

    return {
        "id": backup.id,
        "name": backup.name,
        "status": status,
        "thread": thread_name,
        "duration": duration,
        "last_execution": datetime.now(
            timezone.utc
        ).isoformat()
    }


def process_backups(backups, mode):
    start_time = time.perf_counter()

    if mode == "concurrent":

        with ThreadPoolExecutor(
            max_workers=5,
            thread_name_prefix="BackupThread"
        ) as executor:

            results = list(
                executor.map(check_backup, backups)
            )

    else:
        results = [
            check_backup(backup)
            for backup in backups
        ]

    total_time = round(
        time.perf_counter() - start_time,
        2
    )

    return {
        "mode": mode,
        "total_backups": len(backups),
        "total_time": total_time,
        "results": results
    }