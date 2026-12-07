import asyncio
import time

from app.services.probe import simulate_device_probe


async def main() -> None:
    ids = ["RTR-DEMO-1", "SW-DEMO-1", "SRV-DEMO-1"]

    start = time.perf_counter()
    sequential = []
    for device_id in ids:
        sequential.append(await simulate_device_probe(device_id))
    sequential_elapsed = time.perf_counter() - start

    start = time.perf_counter()
    concurrent = await asyncio.gather(*(simulate_device_probe(device_id) for device_id in ids))
    concurrent_elapsed = time.perf_counter() - start

    print("Sequential results:", sequential)
    print(f"Sequential elapsed: {sequential_elapsed:.3f}s")
    print("Concurrent results:", list(concurrent))
    print(f"Concurrent elapsed: {concurrent_elapsed:.3f}s")


if __name__ == "__main__":
    asyncio.run(main())
