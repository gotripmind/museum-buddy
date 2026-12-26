"""Optional live smoke test: Chrome CDP at localhost:9222, websockets installed."""
import asyncio
import base64
import json
from pathlib import Path
import sys
import urllib.request
import websockets

BASE = sys.argv[1] if len(sys.argv) > 1 else 'https://museum-buddy.github.io/'


async def run():
    tabs = json.load(urllib.request.urlopen('http://127.0.0.1:9222/json'))
    tab = next(t for t in tabs if t['type'] == 'page')
    async with websockets.connect(tab['webSocketDebuggerUrl'], max_size=16_000_000) as ws:
        seq, errors = 0, []

        async def call(method, params=None):
            nonlocal seq
            seq += 1
            await ws.send(json.dumps(dict(id=seq, method=method, params=params or {})))
            while True:
                response = json.loads(await ws.recv())
                if response.get('method') == 'Runtime.exceptionThrown':
                    errors.append(response['params'])
                if response.get('id') == seq:
                    if 'error' in response:
                        raise AssertionError(response['error'])
                    return response.get('result', {})

        async def js(expression):
            result = await call('Runtime.evaluate', dict(expression=expression, returnByValue=True, awaitPromise=True))
            if 'exceptionDetails' in result:
                raise AssertionError(result['exceptionDetails'])
            return result['result'].get('value')

        async def wait(expression):
            for _ in range(300):
                if await js(expression):
                    return
                await asyncio.sleep(.1)
            raise AssertionError(expression)

        await call('Runtime.enable')
        await call('Emulation.setDeviceMetricsOverride', dict(width=390,height=844,deviceScaleFactor=1,mobile=True))
        await call('Page.navigate', dict(url=BASE))
        await wait('document.querySelector(".museum-card img")?.naturalWidth>0')
        assert await js('document.querySelectorAll(".museum-card").length') == 1
        assert await js('document.querySelector(".museum-card").textContent.includes("메트로폴리탄")')
        assert await js('document.querySelector(".facts").textContent.includes("46개 관람 지점")')
        assert not await js('document.documentElement.scrollWidth>innerWidth')
        await js('document.querySelector(".credit").open=true')
        assert await js('document.querySelector(".credit").textContent.includes("CC0")')
        await js('document.querySelector(".credit").open=false; const search=document.querySelector("#search"); search.value="없는 박물관"; search.dispatchEvent(new Event("input"))')
        assert await js('document.querySelectorAll(".museum-card").length') == 0
        assert not await js('document.querySelector("#message").hidden')
        await js('document.querySelector("#search").value="뉴욕"; document.querySelector("#search").dispatchEvent(new Event("input"))')
        assert await js('document.querySelectorAll(".museum-card").length') == 1
        await js('document.querySelector("#city").value="뉴욕"; document.querySelector("#city").dispatchEvent(new Event("change"))')
        assert await js('document.querySelectorAll(".museum-card").length') == 1
        image = await call('Page.captureScreenshot', dict(format='png',captureBeyondViewport=False))
        Path('/tmp/museum-buddy-directory-mobile.png').write_bytes(base64.b64decode(image['data']))
        await js('document.querySelector(".card-link").focus()')
        for kind in ('keyDown','keyUp'):
            await call('Input.dispatchKeyEvent',dict(type=kind,key='Enter',code='Enter',windowsVirtualKeyCode=13))
        await wait('!!document.querySelector(".next-up") && location.pathname.includes("metropolitan-museum")')
        # Reset from the actual public guide; then confirm the museum chooser return link.
        await js('document.querySelector(".tools button:last-child").click(); [...document.querySelectorAll("#settings-panel button")].find(b=>b.textContent==="처음부터 다시 탐험").click()')
        await js('[...document.querySelectorAll("#restart-panel button")].find(b=>b.textContent==="기록 지우고 처음으로").click()')
        await wait('!document.querySelector("dialog") && document.querySelector(".next-up")?.textContent.includes("탐험 시작!")')
        assert await js('Object.keys(localStorage).filter(k=>k.startsWith("museum-buddy:metropolitan-museum-of-art-new-york:")).length') == 0
        assert await js('document.querySelector(".brand").pathname') == '/'
        await js('document.querySelector(".brand").click()')
        await wait('!!document.querySelector(".museum-card img")')
        await call('Emulation.setDeviceMetricsOverride',dict(width=1280,height=900,deviceScaleFactor=1,mobile=False))
        assert not await js('document.documentElement.scrollWidth>innerWidth')
        assert not errors, errors
        print('PASS: live root directory, real guide metadata and credit, search/filter, mobile/desktop, keyboard selection, guide restart, return to museum list, no JS exceptions')


asyncio.run(run())
