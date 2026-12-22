"""자막 문장마다 목소리 파일을 만들어요. 쓰는 법: python3 tts.py 문장목록.json  ([{"text":…,"out":…}])"""
import asyncio, json, os, sys
import certifi
if os.environ.get('SSL_CERT_FILE'):
    certifi.where = lambda: os.environ['SSL_CERT_FILE']  # 회사·학교 인터넷처럼 인증서 묶음이 따로 있을 때
import edge_tts

async def one(sem, j):
    async with sem:
        if os.path.exists(j['out']) and os.path.getsize(j['out']) > 500: return
        for k in range(5):
            try:
                await edge_tts.Communicate(j['text'], 'ko-KR-SunHiNeural', rate='-6%').save(j['out']); return
            except Exception as e:
                err = e; await asyncio.sleep(1 + 2 * k)
        raise err

async def main():
    sem = asyncio.Semaphore(6)
    await asyncio.gather(*[one(sem, j) for j in json.load(open(sys.argv[1]))])
asyncio.run(main())
