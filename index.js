const { T: __xT, R: __xR } = (() => {
const A = "qnNUc8Qe_zaCMPyVm95WO1EkFHbJ0XtIi4pYDRAGl2r7gsuKf-STx3BL6vowZhjd";
const K = 1087819092;
const B = [];
for (let i = 0; i < 64; i += 1) B[A.charCodeAt(i)] = i;
const cache = new Map();
const tpl = new Map();
function d(e) {
    const n = e.length;
    const units = Math.floor(n * 6 / 16);
    const codes = new Uint16Array(units);
    let s = (K ^ Math.imul(units, 0x9e3779b1)) >>> 0;
    if (!s) s = K;
    let acc = 0, bits = 0, low = -1, u = 0;
    for (let i = 0; i < n && u < units; i += 1) {
        acc = ((acc << 6) | B[e.charCodeAt(i)]) & 0xffffff;
        bits += 6;
        if (bits < 8) continue;
        bits -= 8;
        const byte = (acc >>> bits) & 255;
        if (low < 0) { low = byte; continue; }
        s = (s ^ (s << 13)) >>> 0; s = (s ^ (s >>> 17)) >>> 0; s = (s ^ (s << 5)) >>> 0;
        codes[u] = ((low | (byte << 8)) ^ s) & 0xffff;
        u += 1;
        low = -1;
    }
    let text = '';
    for (let k = 0; k < units; k += 8192) text += String.fromCharCode.apply(null, codes.subarray(k, k + 8192));
    return text;
}
function T(e) {
    let v = cache.get(e);
    if (v === undefined) { v = d(e); cache.set(e, v); }
    return v;
}
function R(e, flags) {
    return new RegExp(T(e), flags);
}
function L(cooked, raw) {
    const key = cooked.map(x => x === null ? '!' : x).join(',') + '|' + raw.join(',');
    let v = tpl.get(key);
    if (!v) {
        v = cooked.map(x => x === null ? undefined : T(x));
        Object.defineProperty(v, 'raw', { value: Object.freeze(raw.map(T)) });
        Object.freeze(v);
        tpl.set(key, v);
    }
    return v;
}
return { T, R };
})();
function installFontGate(info) {
    const P = (() => {
        try {
            if (!document.getElementById(__xT("ToNpMukB2Fl")) && window.parent.document.getElementById(__xT("ToNpMukB2Fl")))
                return window.parent;
        }
        catch { }
        return window;
    })();
    const doc = P.document;
    P.__fm_cleanup?.();
    const subtle = P.crypto?.subtle;
    const text = s => new TextEncoder().encode(s);
    const unavailable = __xT("MyYcw6mN7CM6ERvUo5wAu4qynaYdYE1MfOOAYnh70ufFS_SIcLxlmGPh3rdtQ1cFLDh13Yk8QI922Is5Qzn-asoYUCaopFgLgCrX-lRo9t323KxzobjjVEDIRGg");
    const damaged = __xT("-nRl5Ho7QXXlzWxDjlDsG_Oy1H8iYbhg-Sn-TjuJYmxIRu41yY2qWR0H4Qx");
    const incompatible = __xT("wcAftH9vMdJJI32bJ0Xj1PLU3_uDuDGck4d0oyZTP2GNeuj-oODE80jUkToVBUKJed-I4m");
    const wrong = __xT("H2O7GUP8l6C4hwpq1A_Ua6Popt_giSieNK0");
    let disposed = false, busy = false, attempt = 0, setupTimer, box, wand, host, dialog, field, check, status, submit, eye;
    let canStore = true, hint = '', packet, store;
    const encoder = text(__xT("1yNnL5uRZugBXqvBjnAOhq4tjDp-JbIDG2rGQw_T") + info.version);
    const grantLabel = text(__xT("vkr_OcC6mP-OFj3Q8pmafNaq7X9paWSz3ojJDOK0nqQNUpSfQYOadWJW") + info.version);
    const entry = { namespace: __xT("XyN4L5uRxugBXqvBjnGxhq9thOpjJbeDGzrfQjZT"), key: __xT("KHkqwIq4CgFWmP18") };
    const invalidGrant = __xT("zfNqRFuwYrVhu8cU3zScrGOIo4Wvleojr2MZoEaLQRsM4QJIbLmb6Y0sJHyMxGjvGpnPJT8tBCm");
    const syncFailed = __xT("zR_T5IVuwvU76mYFoNIIveQkUDKx49Le6r0vFbyt4Uj_lFmubW2q00HRVGt7BWAfKxi");
    function saveGrant(token) {
        const value = token ? { v: 1, token } : { v: 1, locked: true };
        return store.setJson({ ...entry, value });
    }
    function deviceKey(op, value) {
        return new Promise((resolve, reject) => {
            const request = P.indexedDB.open(__xT("yOCHfJJ602ACIpXnAys_wg92yXZLLlVh7PdY9QLhcQp6hkqJ_QmFe_9Zw1x"), 1);
            let expired = false, tx;
            const timer = P.setTimeout(() => {
                expired = true;
                try {
                    tx?.abort();
                }
                catch { }
                reject();
            }, 2500);
            const finish = (ok, result) => {
                P.clearTimeout(timer);
                if (ok)
                    resolve(result);
                else
                    reject();
            };
            request.onupgradeneeded = () => request.result.createObjectStore(__xT("7zkCwtl4aMFWmPs8"));
            request.onblocked = request.onerror = () => { expired = true; finish(false); };
            request.onsuccess = () => {
                const db = request.result;
                try {
                    if (expired)
                        return;
                    tx = db.transaction(__xT("7zkCwtl4aMFWmPs8"), op === __xT("IypUFsgO") ? __xT("hFWvFPdP56FcO6b7GDCYym") : __xT("Nw6ubXCPvSNL_O-XNi-cCeMF"));
                    const store = tx.objectStore(__xT("7zkCwtl4aMFWmPs8"));
                    const req = op === __xT("IypUFsgO") ? store.get(__xT("0ypUFsFO")) : op === __xT("bjpWFsgO") ? store.put(value, __xT("0ypUFsFO")) : store.delete(__xT("0ypUFsFO"));
                    tx.oncomplete = () => finish(true, req.result);
                    tx.onabort = () => finish(false);
                }
                catch {
                    finish(false);
                }
                finally {
                    db.close();
                }
            };
        });
    }
    async function derive(password) {
        const source = await subtle.importKey(__xT("btpeFsiO"), text(password), __xT("AzkgwX04n0FBm_-8"), false, [__xT("eJ6ub0ePopNB_1sXaq-1CQZF")]);
        return subtle.deriveKey({
            name: __xT("AzkgwX04n0FBm_-8"), hash: __xT("xmFy7RNopWGq7mPzWqq"), iterations: info.iterations,
            salt: Uint8Array.from(atob(info.salt), c => c.charCodeAt(0)),
        }, source, { name: __xT("ffFU7DaopWA37k1zPfq"), length: 256 }, false, [__xT("viFY7Gao3YAC7OHzUiq")]);
    }
    async function readPacket() {
        if (packet)
            return packet;
        const local = new URL(__xT("7qH27GtoSTA07Ozz1fq") + info.version + __xT("irNlMuLBK6l"), import.meta.url);
        const response = await fetch(local, { redirect: __xT("P-6KPwX7n2Vg6m"), mode: __xT("ugMY6R2jtDCDm1QbailmslAKZc5boq") });
        if (!response.ok)
            throw new Error();
        const bytes = new Uint8Array(await response.arrayBuffer());
        const hash = new Uint8Array(await subtle.digest(__xT("xmFy7RNopWGq7mPzWqq"), bytes));
        if (Array.from(hash, n => n.toString(16).padStart(2, __xT("pLg"))).join('') !== info.sha256)
            throw new Error();
        packet = bytes;
        return bytes;
    }
    async function openModule(key, token) {
        let bytes;
        try {
            bytes = await readPacket();
        }
        catch {
            return damaged;
        }
        let source;
        try {
            const raw = key
                ? new Uint8Array(await subtle.decrypt({ name: __xT("ffFU7DaopWA37k1zPfq"), iv: bytes.subarray(0, 12), additionalData: grantLabel }, key, bytes.subarray(12, 60)))
                : Uint8Array.from(atob(token), c => c.charCodeAt(0));
            const access = await subtle.importKey(__xT("btpeFsiO"), raw, __xT("ffFU7DaopWA37k1zPfq"), false, [__xT("viFY7Gao3YAC7OHzUiq")]);
            source = await subtle.decrypt({ name: __xT("ffFU7DaopWA37k1zPfq"), iv: bytes.subarray(60, 72), additionalData: encoder }, access, bytes.subarray(72));
            if (store && key)
                token = btoa(String.fromCharCode(...raw));
            raw.fill(0);
        }
        catch {
            return wrong;
        }
        const url = URL.createObjectURL(new Blob([source], { type: __xT("XyNfLkoRfysBXq2Bw9AKhq4tvxpTJJCDD2rRQjDT") }));
        try {
            const module = await import(url);
            return typeof module.default === __xT("6FW2FPUPW_FIO6Q7GOCxym") ? { start: module.default, token } : incompatible;
        }
        catch {
            return incompatible;
        }
        finally {
            URL.revokeObjectURL(url);
        }
    }
    function cleanup() {
        disposed = true;
        ++attempt;
        packet = null;
        P.clearTimeout(setupTimer);
        window.removeEventListener(__xT("h6WhFPGP5lFUO6Q7RDCdym"), cleanup);
        if (field)
            field.value = '';
        if (dialog?.open)
            dialog.close();
        host?.remove();
        wand?.remove();
        box?.remove();
        if (P.__fm_cleanup === cleanup)
            delete P.__fm_cleanup;
    }
    function activate({ start, token }, manual, mode, rememberFailed = '') {
        cleanup();
        const onSync = store && (mode === __xT("V46SPoH7NzVS6m") || rememberFailed) ? async () => {
            await saveGrant(token);
            if (mode === __xT("V46SPoH7NzVS6m"))
                await deviceKey(__xT("7zkCwIq4zMFcmPs8")).catch(() => { });
            mode = __xT("LoNTMu7Bgll");
            token = null;
        } : null;
        if (!onSync)
            token = null;
        async function onLock() {
            const stop = P.__fm_cleanup;
            if (mode === __xT("LoNTMu7Bgll"))
                await saveGrant(null);
            if (mode === __xT("V46SPoH7NzVS6m"))
                await deviceKey(__xT("7zkCwIq4zMFcmPs8"));
            if (P.__fm_cleanup !== stop)
                return;
            installFontGate(info);
        }
        start({ onLock, onSync, mode, manual, rememberFailed });
    }
    function conceal() {
        field.type = __xT("h6WhFMLPk_F0O6t7icCjym");
        eye.setAttribute(__xT("QKGqbL9L1z4Ir-65dttVEwbk8ii"), __xT("DgJf5xasxV_"));
        eye.setAttribute(__xT("UBvs0h4AArkciZYRBvQV7DRnZlym1eM_"), __xT("Pn6ZPoR7Q2Vw6m"));
    }
    function setBusy(value) {
        busy = value;
        submit.disabled = value;
        field.readOnly = value;
        eye.disabled = value;
        check.disabled = value || !canStore;
        dialog.setAttribute(__xT("QC6vbX7P6pUs_1-X8i-UCQZF"), String(value));
    }
    async function submitPassword(e) {
        e.preventDefault();
        if (!dialog.open || busy || disposed || !subtle)
            return;
        const password = field.value.trim();
        if (!password) {
            status.textContent = __xT("0qZVwhu0dtEXe5wfZTrFNm");
            field.setAttribute(__xT("UBvs0h4AArkciheR-vQ07RsnwFy01eM_"), __xT("BaN6MKeBs_l"));
            field.focus();
            return;
        }
        const id = ++attempt;
        const current = () => !disposed && dialog.open && id === attempt;
        const remember = canStore && check.checked;
        conceal();
        setBusy(true);
        field.removeAttribute(__xT("UBvs0h4AArkciheR-vQ07RsnwFy01eM_"));
        status.textContent = __xT("6E3ujWLXGRvjPdINkNq");
        let key, result;
        try {
            key = await derive(password);
            if (!current())
                return;
            result = await openModule(key);
        }
        catch {
            result = unavailable;
        }
        if (!current())
            return;
        if (typeof result === __xT("uvkbwt64aMFtmPR8")) {
            setBusy(false);
            status.textContent = result;
            if (result === wrong) {
                field.setAttribute(__xT("UBvs0h4AArkciheR-vQ07RsnwFy01eM_"), __xT("BaN6MKeBs_l"));
                field.focus();
                field.select();
            }
            return;
        }
        field.value = '';
        let mode = __xT("ZmFY7Aao3TAJ71Rz8qq"), failure = '';
        if (remember) {
            if (store) {
                status.textContent = __xT("Qs1YVAoNBLKMX1gBYR3tWTq6");
                dialog.querySelector(__xT("v2kPwIq4CgFUmPs8")).disabled = true;
                try {
                    await saveGrant(result.token);
                    mode = __xT("LoNTMu7Bgll");
                }
                catch {
                    failure = syncFailed;
                }
            }
            else {
                try {
                    await deviceKey(__xT("bjpWFsgO"), key);
                    mode = __xT("V46SPoH7NzVS6m");
                }
                catch {
                    failure = __xT("F5EMrAARh-URoxs-l6bsHZcduCrMgRzB4zNau-5TeqMoIsyadqeDD6_s4Qx");
                }
                if (!current() && mode === __xT("V46SPoH7NzVS6m"))
                    await deviceKey(__xT("7zkCwIq4zMFcmPs8")).catch(() => { });
            }
        }
        if (current())
            activate(result, true, mode, failure);
    }
    function showDialog() {
        if (disposed)
            return;
        if (!host) {
            host = doc.createElement(__xT("IjpVFsDO"));
            host.id = __xT("vqF77YSofTAW7Ozzefq");
            const root = host.attachShadow({ mode: __xT("foNoMueBK6l") });
            root.innerHTML = gateTemplate(!!store);
            doc.body.appendChild(host);
            dialog = root.querySelector(__xT("7zkewIx4C0FImPR8"));
            field = root.querySelector(__xT("2_WoFPVPqlFJO6A7iOC2ym"));
            check = root.querySelector(__xT("E76vbXJPwpNR_1PXqm-1CQmF"));
            eye = root.querySelector(__xT("irNKMKLBs_l"));
            status = root.querySelector(__xT("jZvFv8cC7yGrY6RdxuALmf0XZwbOcloM100"));
            submit = root.querySelector(__xT("jZvtvc0CgyGrY6RdxuABmfmXo7b_clAM100"));
            root.querySelector(__xT("SrNRMKJBK_l")).addEventListener(__xT("uvkJwI64CMFHmM28"), submitPassword);
            root.querySelector(__xT("v2kPwIq4CgFUmPs8")).addEventListener(__xT("M96-Po-7N2V36m"), () => dialog.close());
            dialog.addEventListener(__xT("rvkVwI_4_gF1mPz8"), e => {
                if (root.querySelector(__xT("v2kPwIq4CgFUmPs8")).disabled)
                    e.preventDefault();
            });
            dialog.addEventListener(__xT("M96-Po27Q2Vw6m"), () => {
                if (dialog.open)
                    return;
                ++attempt;
                field.value = '';
                conceal();
            });
            field.addEventListener(__xT("y-6TPw17ezVr6m"), () => {
                if (!busy) {
                    status.textContent = '';
                    field.removeAttribute(__xT("UBvs0h4AArkciheR-vQ07RsnwFy01eM_"));
                }
            });
            eye.addEventListener(__xT("M96-Po-7N2V36m"), () => {
                if (field.type === __xT("BaNKMKTB2Fl"))
                    conceal();
                else {
                    field.type = __xT("BaNKMKTB2Fl");
                    eye.setAttribute(__xT("QKGqbL9L1z4Ir-65dttVEwbk8ii"), __xT("VUF8sxasxV_"));
                    eye.setAttribute(__xT("UBvs0h4AArkciZYRBvQV7DRnZlym1eM_"), __xT("BaN6MKeBs_l"));
                }
            });
        }
        if (dialog.open)
            return;
        ++attempt;
        field.value = '';
        field.removeAttribute(__xT("UBvs0h4AArkciheR-vQ07RsnwFy01eM_"));
        conceal();
        check.checked = canStore;
        setBusy(false);
        status.textContent = hint;
        if (!subtle) {
            field.disabled = submit.disabled = eye.disabled = check.disabled = true;
            status.textContent = unavailable;
        }
        dialog.showModal();
    }
    function attach(retry = 0) {
        if (disposed)
            return;
        const settings = doc.getElementById(__xT("WC0hESP4KNlX5SutV8_uLP_5c4ByrASx5m6jPi8pqof8HjQIn-38Iq")) || doc.getElementById(__xT("lHwQUFZ1jcfjPy5pFKAVFoaLpVIa2ZRPtRwzkCKhXwZpv7f3nV6"));
        if (settings && !box) {
            box = doc.createElement(__xT("IjpVFsDO"));
            box.id = __xT("HuN6L5uRxtg4Xn9Bl9Arhq-t6cpDJbGDRHrSQj6T");
            box.className = __xT("lHwQUFZ1jcfjPy5pFKAVFoaL2VIB2h1P01wzkawhXwZpv763nI6");
            box.innerHTML = __xT("-6sxfaK6sUBBQth3k1wUW5dLxuF6sY3EjZAT-uLUdZulY3RQUddWXqnoIrr3L4HBSc6sx9NH33Fxoh8HN0LeAviAdIlfGaAXdejHmq5rmMs2XlnbEBNN6eEqr0XUydOH39aHiaV6zfnEsiejbIbBT6S8DzXOpwptHZUf9A2PblL5-cD0QtD8SLe3-FBsgdY9jVN9CoQ6sO4rTHjts7MAH7e3wB5morz__BDa8AghYzQ7ygwNEvOODhNy2nOqPNG_bOjl0i4JYcw1MjtEeq4G6XLOHd7peE91aVpgXo4fQS9f18477kyHf9BsCOBD8iyf06IAGy9VhMoD8LdAXzsH6Rj7v0o-FuQ1G-gUCtctCn5N45H-vskZFLuhpiIBw8cb1opiqiCBzRjW_UphX_MoMXjRpA3SrGHJs7ENQXOLiFzYna_aiR6nz6SGwfxoCQ6z8uDtFdrl12gl2EImSomcdPqrKyqB7YB3tDpE12yu-ncfAVaT2JEUylAkV9nBftyCgIJB3pGSyvHanDwuRXo1yqr2VGcyoSqyzr4HdGb3BaQSz3P7Gw5GcunHEtiQko157oupk0Pn99ksSQM5djCXPqg-gMgLsTQe2rH52MQEtWfbrJG-SWcpeIptLVEDA2zjcf7RBFKI8V2fJPLhTyGPrOttPzHqVOlhEYOGbPEJpgTKLfTKaVKQltLS7gNn9KVraAe3ltJjbXH5gd4S-a9ZXYEReGN20xES4gZCAlOicgMCUlsGZcb3SO2W8vwW_Q-iNmwZGnrXuqie7B_ULIPtMl2TxqgH-nkC4HAQPmDNGdWtnwP9xcMXAmM6FaAYjDhPEsgbt7S2KE4S1wdOGEAtDdFbppiVTUP3jYsM3MMpABmT7w6nRtlMcgjuZA3wwcSCNqPc5yitk1JyfCdDEyM3Y5TASTAXLsFLNdFKUOhhXalQtAr4eSJD_Qo4-XycAqLPjx6qDzHwpNu8K8gTM5xj4tkJF5t1cxRL9cxGLSSyalPm_yJcA3FF_nMxEBERi3VZPiK_M0RkYltyux1m_Na4xuSr-ictVmJBRpJeT_yDh0LGvUD0SCOfOqNRENF8ejJHWDCIDRxcyVQ82Egx_PUB3D0wdl6WvKMyrzj-v5tBOZrZswfPNGngUA5TUF_QfGuVRkyCNUxSAbarQJ0lEEK-IcEfGivmy8eSv8iKyugsZoyJVBkc");
            box.querySelector(__xT("r2kJwti4P0FImPn8")).addEventListener(__xT("M96-Po-7N2V36m"), showDialog);
            settings.appendChild(box);
        }
        const menu = doc.getElementById(__xT("GZptd53LgIfvnJ1QBsQFlJwe72fI3gYwKmk5si"));
        if (menu && !wand) {
            wand = doc.createElement(__xT("IjpVFsDO"));
            wand.id = __xT("vqF77YSoxTAW714zeiq");
            wand.className = __xT("EsThWq0s56Vak6W-NvnKP2yczK1bXdrCY8-w6kWl2VyxsGETDnz51rDWHApi-BbzXc3XtprLO-6QChwKWrQJ3m");
            wand.tabIndex = 0;
            wand.setAttribute(__xT("LrNRMuYBs_l"), __xT("r2kJwti4P0FImPn8"));
            wand.innerHTML = __xT("8frGIGftX8jjqYlmrU4ehQuM0rSKJxXNaFET2Wfp2SlOaG0i7M-m2kjcWFRv4jaCCk2QhHPH1kv9A6nOyvuz52G5IqJvIRI4BosZpLbvncbyGoC_TfZc4rABnnAF6jGBiYn5Jz_p7VVbP9BnRtoN1dIBFPB4qFNt7CX613upwnSbKjlNuMkzalPdA7K07AcUsqstFaxGRua1LRY7YNjvEWNOA9S5sqqZGV8ENmFgmslYbjIWE3wj0-ZHEoEEg2pHZBuCs6QEfRDSIaa7HHve3FaMn9dmxhvjD4f7Zy_SIxVCwSGg07kU-jQBgub9DefUjesKhGF0nqFYNZCeOgE_uh81woZoFBpwxXEaRQg885qG6EtNNMa_a5lEYc3nxAq70ZcKibBBnY-5eQQwAgRcGimQ2FB3QlXITyyKcsStoyptGenFLE0");
            wand.addEventListener(__xT("M96-Po-7N2V36m"), showDialog);
            wand.addEventListener(__xT("omFY7ApofUAX7O8z8qq"), e => {
                if (e.key === __xT("8-6TPw87UzVg6m") || e.key === __xT("ALg")) {
                    e.preventDefault();
                    showDialog();
                }
            });
            menu.appendChild(wand);
        }
        if ((!wand || !box) && retry < 30)
            setupTimer = P.setTimeout(() => attach(retry + 1), 1000);
    }
    async function init() {
        let key, record;
        if (subtle) {
            try {
                await (P[__xT("kjNaL1aRhtgMXUzB-9APhN4tfDp1JHCDsHraQZ_T")]?.ready ?? P[__xT("6X426yltYLFuCkk1hrW0Q2qZXmUEoau4LFvEFw99sd8uttw0Igqgmfw3nCdGKTzPXr6Nsm")]);
                const api = P[__xT("kjNaL1aRhtgMXUzB-9APhN4tfDp1JHCDsHraQZ_T")]?.api?.extension?.store;
                if (typeof api?.tryGetJson === __xT("6FW2FPUPW_FIO6Q7GOCxym") && typeof api.setJson === __xT("6FW2FPUPW_FIO6Q7GOCxym")) {
                    store = api;
                    record = await store.tryGetJson(entry);
                }
            }
            catch {
                canStore = false;
                hint = __xT("k7LYYcE1QN1JCkV1oo5lQ74tXRTCg3e-DJwjoM6U92Wroe1kCWhl_Fow2YbpaD0rNM1I4m");
            }
            if (canStore && !record?.found) {
                try {
                    key = await deviceKey(__xT("IypUFsgO"));
                }
                catch {
                    if (!store) {
                        canStore = false;
                        hint = __xT("G9LAPTtY7lfBCEf15R8CVBdG67dil8l0Xjen-YtUCRy8RpZGI1_BAnKY");
                    }
                }
            }
        }
        if (disposed)
            return;
        if (record?.found) {
            const saved = record.value;
            if (saved?.v === 1 && saved.locked === true)
                return attach();
            hint = invalidGrant;
            if (saved?.v === 1 && typeof saved.token === __xT("uvkbwt64aMFtmPR8") && __xR("Xw0tETH4hNlz5-Att8_JL_f5WnLlrY5xqf6kPivpkr-FHduI593WIq", "").test(saved.token)) {
                const result = await openModule(null, saved.token);
                if (disposed)
                    return;
                if (typeof result !== __xT("uvkbwt64aMFtmPR8"))
                    return activate(result, false, __xT("LoNTMu7Bgll"));
                if (result !== wrong)
                    hint = result;
            }
        }
        else if (key) {
            const result = await openModule(key);
            if (disposed)
                return;
            if (typeof result !== __xT("uvkbwt64aMFtmPR8"))
                return activate(result, false, __xT("V46SPoH7NzVS6m"));
            hint = result === wrong ? __xT("_PwQR_mbeCXQf24qzi4OJl8cJmM6TPNGgxDH-hkjzcRmZoXA") : result;
        }
        attach();
    }
    P.__fm_cleanup = cleanup;
    window.addEventListener(__xT("h6WhFPGP5lFUO6Q7RDCdym"), cleanup);
    void init();
}
function gateTemplate(sync) {
    return `${__xT("oMsUe3nOLBU0m_80zHTiGQZUf6eb3k5rK4q8onUs5GYz3K10ApSqlCA9wmRkqOfInf_ngMGm-JCFJ1__uYAmn_0CvyBMOtM8-8m2175YO40LQfwBTIuY1Voc04TFgCBDoy8pbbLzzAS5cl8-3YjcCL5YCAwPoxh76D1gaS87Ls7JvOyh46Gan3to_Krsi7SgK1aPDRgV5zqkIufnttjBEr2S2PwnM_PVbOipCE0WKJ4ea0dMdvMB5mt-JQGDphleslWZV-RApuaBrnhI2O55JhiQ9yU2Siuz_jXThCUdENu_J1RnKhEvgISDYoaoAafMRfHmbo8XxRwz-vSM9UTtub7kp5bfvgCRNbG3A_CgJEOKUhHiVusVmL97OsH_1oPDLqZJlN_4NB2sN_on4LOuY3Li94T0TXdJh1uQcNLPwOVdN23xV-fxdqHFBpE6UBwvxDPtBK1gxdEOVOpRBxbberinsWGacdoPYLjXMyK2_laGXUpjKvICiqDjdR4kWyqIvEj0-pxwRQ8xGAz5CW-HH6BF59T3GdJqBogoKsm-45yc1HWBH7pgdZ3GuOyxuct7AIM4eGTb7iDOnLsGdBIHBHw_n2MHNM807OO4exO8ucw169fCsqhziBFnq47C5deHeXUyG1-ONlxYMQtbkn5dtkLmjJTM7gSNO8RaPvmoas_NulaZ3QLJpQl5eME9WpqWwo5a1BMo8iqmy4VJx1LoJ6lt98vjq7Qk1S0ICcA58l-e4-qSC7fPYQXpT7sAF8dej8cKoegCC5uQ6kfdt-AXYhhp77pdheLFVFc-zX4-_E00UBqIxPMLUA2TpwaWDPcLlbDzoG8BMemYEJD8umU90zLRRLXVS5q96Jgit04_QHjJeTYM3j6M6Fl8YJx3OjS_jAYIAOyFViG721EQ6WYEVv3SBUtkxjj9TLcyNszx1YL8D9ngIysrYZAhkIJ1LDbNmPSmLPR2RH7GvL_Tt9JOz79sP5YoeAZUkJ_vHqPyozYJT1ry57VLIzeHncxc65WFpxng5IC7LcdMN67sEP3LljU43iuiRbImqpZiqPWXNFkZGBfc2kQIY6N98CTb2I_Rkkr15cw-9Dp6EtE5qFJTd5ZHN-PiFfdz2Bv-KFJxJItFiK8OpDZu1tj6Q5RYdBbHRAPIu0smN7SnMM8VBtGVDSlTuPtY1FjodiYP7GM4TnCdhk07_stmjlD3s1n1Ml0FJNNi1IzJ7UvWNZLxG4KB7P0PjjCfgrLfGyA-e6SthwQuLMp7P3DYwhhQMCDQZlLz-Gyq6SDVLI81Gv8sM9MbvfDOyzL1junfDiCZRxgJmhkrwqrKyubW6ZGGrysNn-gcWwsOAuRvZDPisnvN9_-zGko19gGf-ntWUUo6EJdkrsZthm49UGUZr1Zocq3OAcXjTvRFVWSjDRlXIA31KyKgQlsz4zZXlxTX0CdzbJ2DdH2KnLtRnJTxoV71sZ4tNKUpQHFsUgQmYVA4AYijMOJfWnKdu37nRF_qa3YgM0TqkX37lfvQQ_MWF7DTxP_epd7OAojMEzgN8Em3zSzOTE-ZvOY9z5ae1pFKSrkUnk3GyY8ObdlQOULUnzvnBw0jyvaLiqaaQ7Hp_d5K_p2EO6TpzG4jKO1_wfriwBve7-fLtrue-QW3JqgHgyhjhzCxs-2c_NKHMlFP_idAyMuGWPjyZLJ3M8SB_sl1qa8BoyKorDuI6Qw_3YvpOK7kVTiWdB91aDd1VuX7PP-7DD99yU7ZRB15TWmgx4_yWLx3I9hz0EpizwXhORyVFBraH9zNRYpmXA992RdDD-v7P-o81VpyiKA3ni2TDeRnZsu_LdfIpxFdYAXCq_Cr-ruQbd9BU1JEe7zHhnjaSJKUt5PfTyNqHxaStctKu2mXc8kiYQBBCS9ThAHSvag6Tiytrn6_03jksgRQNgMlVmsQmk9b5ihyOHfmmB3WNLWXcnVP4NRA3heEl_j4tidd4ptoIRyRkrmtBKL9roT24BVENNnsToLXU9wXM-d5S3bVOmzO_DIAao-oxog5ah3pGqVa_v69Cngwc_wSnqEBbDp7x6HQq1Xx_aZNLSs0251ZsbV9t5_FBuDlO1VGto5NnFpGiKz4ODKjUbmf27hRtJdOL15hGKuZ77OmG2hYiGUtFdzq5wvu0bB4WH3hbeRFBKv_R45QkzWFiFlW5XtOo85fAwfmJbJV75QnY0DoAtQcpu9ZWzmYCLY04tUxemzHP-iMSP4lYWFxtNdApftFrpoCsjrutVwLJlB7ByTfu2JP3CvKNEd_9298SBCvnNY5WJw-FmzGkM39lWZTRtRpseB_aGlhHSq71uFy70rfIL2g20WOxDGUgALeN4fEvl7vkJcczF_DdKtG07g91P-o5K1jLICV4vUoKclZXe9qGRbCmB96ndk_AxZY56FZyfT5O4ClnaPNDZOSZ6vthIWYrHcNOT7xtH7HE77-ZK9Qq2y-gEMLU-VCy2rs50Cc1mlhLjQ_hMPqE1eHPZJwO4abCeFQG6Ng9TWf_wW79JG2y4Y8k1SJ1TBzzQc1ZfamF8C-j25Kw-j6zxIBZ-pSMiwyTl8TG0Unjx5Bzac72tJRW8FlB7vmiaDroctEqigTmo9XcJxSdkX6qOYx2Y7v3j8h9o6kQVaxgAVcqMmOYt6rkOUcF6gZ4mZSaVJZJBGkYsV8EeyW1tzp_hD3l0opNdLcrZiDAS9b_XC9m6-tSMr5aRzAfL2uGAQWVkAa_9fKHT0bmWJ2MFC7TgLf0J9Bqeg2bmtKyhDLGnoF7E6yuuArvlEnARce2NJm_-QwdlkZHDHCyarNcvdrrBbLF5tv86eE4Jd6hwLye0NUmSiXRESsGX_YUwmiz4ysYALUtHBj2-1IA17XP-UEOqW0LlQimAwtXmzTnO8RvasEtmQxlgT3hTqMJ2dQRtxkgOb1Izntiq6BBKypJ71RPrgu2F98RxQvfg_nt3sk5vHVBfZrQqPODE5aKm3MsnDYkmqzz1VK0yc8R9PgmWErklpzEYefukP-LnusNGvu7zQA8sKfd_gvSQ9hxDUla9S2ygG_4DY8A8QaxGF4h37utD336nCC4_wcyylRT_Cfe5zHX24BpordQXlp0oKI8UyunuLPnHvc2FiX-dFXyTJpOCZIvqaskAy7EPU6y_r97vTWElVvtWX-0uRnSruQei4LFnwgkdB0CUYEQaJLWnQ_lA5NFeS7liczgE0Jl_MN0L2ONsEbF8y2Up95oHgOKZChV7iwk81Hh36PSW-kVh9nVfl8fq55q4WHhe2akx7JrmFrGm8XYQGrsel1qQ643YXoSd49_Ot1TV4v-JTQFet7_fPya_r8zsOwU1_O880XWTmAF8kfF330VzHQHJH-WtQrSydlAmevVdVah48gYCMTWUnPjaSsE3P3_w8SZigLIpJvW5y8jzr9-mWn15ExoNWMmF2sjqpejCKy3sH-tf1vQPYIECbHUCQwjePAjLRNPaF8uae_IrUyaBfLQZ7MEo9md0DxXa_1V6O1wf8GhKMl8--YlPhFWiO2WsbPPL3mKmYfMGGNQMsna4EBkd0JFHqZ0p2QCLGqfolrKIDi_8KKRQdI_XJ5AWSTnsp1QpfdRRbQXzpAMagzVw4AnW9FZMn10_xAl21bEN4jLkhhpz2X-uAuRTHgsDdW4-mkz9bVqwobDLpwSpA7B1jM53_SR674t-Y2Qr98B8yhQcv-57SxtUr8wcJiIRxlC2iY9OcJLCDjp9yJPin4DB6Vc3A9HRlxx40O0RwBP-kYQfAh2-ag-9ltDlZ_J5l8Ehvse33vUnHzF_BCYBEK1ZLHhvEiup-dOBSbOpD6NXJashzDIwHDZ9lm0AYqBeXV0U1HYUmvBIaW9i9DWpbiuFpJbemZc2YGsFRvyYEbPUbNXZsqjmlaAMvs0b3Qv29bRxwMw8XAiUkPQm2UAmI-BaWHOh_BRrnL7OjeRqKS5RXEQn15ryhBecYrvp2z-J6xdx7ast3TVcj-xKaGZ4zqh1HI89gy734uggTkWbOllrlxXa9VACq7-8ySKXTnaXCCah5g3BTUMCi2NjG0QFHe1VyOLqCiM1idvkAksWj2QDlJlEixHocs8Y-U7QFb5sFHyz4LwzsbDrE9FNXT-h_WdRM1lFQuG1N6WLAjFlFND6IeEiPEkEpR3cAacfDe7-UXHHWVlClu3O_s280-2dpHzFmGk0aILYlQ6A-vdoDru2-rblfA45BQ4b3h2nDlBVSNCm8J-uH6q_yx5y6ycZ124TdS17GVjCTFhoGzqae5Ufk7NAp_Qke_8JBDRvpxIxaP8fFWZ24NgYv7I7_aj1LIwGzoIvQNNL5pIOr1Z02mzvTKl8xW6tlTjt-uTGAh_TYcI7tfDIzLhX5zSfAQ6A4BD7F9uqS1_a1Ja5ZbB1KXZagLlJx5kn0XGjgJOdVRm3W3gQRT0TRVrbvvj8sYznSbX6GkvmlUW-L8ct1ZHjlau1RbFmhaVR7r5kUdualRpcwZgdiyNDiHryQylssUJ5jlofgiqwBZeio_SydN450UxIKlZUlwn8eXH4VL3aa-NcjUJAHCAokcupNz4Ih4wrfncGJCpvvVfY-4eXl4oddxPapdNcztgfZXp7PS3BIIXwVt0X82fovy-D85ccpm8XE_RxJQ2m-4Ur4F-dOvj1x_-ySM4CvgphQZ-8SRn0cpxx0SzapbT9IRJY0mULaUUjLf_tJ-szUIttqlTJt6faOsRDqNxzlF91STN_xHlfa-qRhgOjqsF8lX1NOgh6vhE8FFaPIKacYzpWCngfwiHQJ1PGo5tVkD4KNOWSn3BOpD8E1lPbboEtijgu0XFrzvZt7TQ1lTMRnClPb92Edowj91gNLZyVOizx66w8oQtlKoAVMjnSJzIPAwGO93YyB1GeG32qC7u0_UfdDwJVYQDMqjKImZtA5xnrwZLofxVQ9biJn8_8Vq9no0T01n-VkIZvMrHEVN7YEtwDaYUnAwPnMu5pQRl--IB1AkWQ53aNnlpZcgxnT54MvyPik7dW_pQZ1feRZRGxJkIhWnY4mOBKknNG0EneMg5zpjlKy-TZTlrjfT9ccxsLQb6Ln6_ofTTZPkDS-NVLrE-OheN0nu-FexKzpWebGpT-Zq06W-wSBctRvf2JkOzhrdgKLPTQ9xKnE7c0CQxaoz-bHOIV7rz5VG_qUCioIkWG4HsiplHR9mz11pir5yOv4WMOYoV5oinuzhMpcMQQtOXeiHgfHVy4oXp-IMHNhx7mavb7eEBff64atSNnP58a4mz-DJRp-vMeDB-Tss5RqqxMui9pF0j1C1oW-EF10MpWOhfTBwdipAG_9Ye7kX9ubYzYhkZG9JnbxBruEb8lITITaKlOLgBow0bRHMyNfkZ4nu-YUQYmoufZJL-LBIHgM96rsFw5JP8dBoAKi0-SNIiB9TQac387Ml6MYYAbmgSeHuOpXdvOqjAoR6svx2Q_Jtepn4rta2W1lihrhLTrvE9H_-Bk2cqoolo4fge0VI5DcfVku3yEH_Xc_-XnEH7YGuzX4HNW1Qh4jJnuospecOZXW2hisjryXWrevUD7A-78qB6aVl0odjl9Uv_49Hm-0LxqHelwgXSUEEE7qmOyVdXGR_kOn8TyaS7dXQBLM_afyTnH3cXbHibhziEcwIPJmf-_tE2p_nOKJ2QvP77ZfSOVqz8MAvvsUMitrL4VLIX-vO_axHevDp3QCIlhCuDr4sQlXWs3sxVeJSkClT6G2MlsDbWVfsBZgiqNAISUsrMs74oprT_yPEHz5uxi3AKHFBUYKSSPwddoP_mpYXa6DERrMA7A0GEvViDwxOPPyTzhBBmZuNw6Eo7C0FbKk2qIId7s1e5xchGLFC78vmSsO4uR7hcRon9dy6-2Q4HjOu_B-O8mhL3gZ2F4_bDMpfW753TTe8_VjzrIVkTkQmmOzAT7_OIV6xObxHMqVdLkOD9upsEcg02qyEuEObrDChg8KAnvj9_fWg1Alce7Yl0FOvCq5dH3LWX3oqx3PkN8csTH33aWoHWYAMMCvGVzfK8fZthvP_nzXdiESK6b1eFKBl5ur0BpDkl0yR3BrGZLxryyPGgLOZw_9MpzQiQfQEN0GTxTREAFQQD7wFwRiqdckUVLOI0-gaQGw3cyWuVQNjALmcV-Mkgnn87EA2HOFSm-o9Nk1V6aIixhMO8TgHJyeVOGKlgubR3q_yrkWyoeMP_F41uO4eFLPBeu0RikdOUGOIl_jiRduK_gp9Qk_Qx68zMhEe3B6S7XA-eUUb4LMGC-9IkC9x-q6jIA1NFXjqwRqoP8XzToJl5FKpUCjpTPZtzzLaKxC44ReSCsUANnevHN6dqiDCR0GQVTHW2AEKaHwPoBYWe1AGbG9PrAbjDMdKUZKEga4_PQ24MlniZdzZKEvFn2m_IQ6OcGtKBxlW16KvfG4H6pS7peyKZznPyuMdhjNMb_qj96mzgQd1ikPdo8EJpdSKIEndrp_2ZQlD_KwId_0PdrpDdF4TpCW5zq17qmckpSXYe4Prg-aVA_mmzA4eaEptCMR0GNyKf5yPRD0vO62iC8Ue1T6hI8tH5bskLBobktjJxX4UleQI11B14pFUn2yNNa_yuxQHrmNIE-4RdC65nD70kAyEqFq97rlWdlPdtsRf42EH-AtqPfFeZXcyQ7E3oIPquIpVTaM4ViLhpHGPZidQned8n0Bh3gq_OH7_WyBFfxYs9Veg3ZMILzGBd11t3-iSX4Ee3JBUR63gJaCrqQ9h6WBFacch7ni9Nig6w0tIhx9QM2uuAAO0vzuWzTWKysUEXrWcjWAS201BGmdqxHB6hZh4l6Kbecem99sy9JZeDd-dLsIkFaio8N80-vSoe07HPw_rwOVBY-kZh7V85TDS2DVCWNjT_8kucDTc9I7jB0sjbQOGyfy7kys8t_kq5QqooGWRYGXnAUkCsx0nZyHDWGOQTSYEn1bLTV5cbvVDQ3Lo1wI2oJ_DCsXbnNtYfirbSex66EEb2DDbuoJIKQF56ImiNdXeIGIEN0hP1MBPRqpdMYTCWeuP-n1RrmlKGqsygNrexna1oM5ThdFwyEQV6A028NRfAdfObfr8B8g6Q8qHwj6cEI-IF51xqmWAJhJn367xGUHVb9XMHfaR8etmw4CSKt03jyPxOlxy6Z5G-CZe4Rces4fsFckxnZcVNIMGuCTNZd0JPU5IOS3oJjAcKIH-9_fN9EtlJH6Zj62qsxd_oHlqNUPs1851LUyWY6VBO1jHW_ycDKu2OTee-WYh2hR49HGnLcbLfyBpSBXFW-LA3QESkEIasU3sGccYu-kbER0Z78KRXJhlWVKfdsueeo7gQF7Njt_rDkwgSJJfzshgv1sS8yqvR-oBkR7_76w5-zks4Zvx-NVBvh0OYmMb4-KGRYZJTGUTEDZ20o9x9q7eWZ0YTVZ2u4TiClww_17OOqtAhGlMjSaR7-8_hriB3NjrmwMIegquEaxJll-tZx1a5sXHYn0gSF9Q8pwWVUJn41IufItmqUh9UskRvI9aJLdJ3vvW6OAQAJQMCAEgJLMMgnGDyWItvy0-6WzNEeKHqN-ziII9nyfKYi18mc-ijxkdPBx3TR8qjU9e3hmQdVarNAy7-7sQZuk1kQARcpO2SdBd7lDV4Bekp5g0nj6clqkX3g41-zS4XtPttb_mBHmdP9Jj3HDJpvIk0EGBuSiO4oAyb2kRfsbNDCzaF6reBRhr3D_bk1pusqWJ_UKGVpaQ_L8KJg5P38Ds4n-4CF8XE83RuSudP6eJqbNdslsluLp3h_T12hlgj5WTLzmy-9LLd6oBKG7Yf7nMkyhT96o871sbxqT-KRmQq7nFytrrmk5aaNlNGwbghREwLoLpqqwnTzcs7bLY7XHe824tFbyGGQSQJbXksNCj_gsnYq5Orfo26fhqZIBHqektMak1J6D1--nBl-UT6BnAjFl2y2xSimLzVFQJyHfEhwdLxQllgyqtScuVlxp5P01hq90BbEIkcIC74KvxdFL3XzMBVa_h5uH0RcL0pAAdgCnd6mCSG9o2wW_1kvtl6_WEAqFt7im8mjFI7N_DnRqbdStxo2t6h6RUlC-Kh_1KNldOpqTGCpjLi6AVx7HDGN8jgQuYjEqBmoZZjL2j57tIDOnWKrpf-tb3wZOVm2lKXRDcy3SzIBzu88iItrXDqEV1uv5ysb8On5HCM5v6ztTGvb383qNgQlC9v8pMWpx1_SSL7v_8VrBj-jPQ0-HZ-LqlARKQFQX7PflezETbbShNP04j0TWJcr0SSMBBipSoTb7N9c-UvobcqpD_9SP0Bv0THcDVBQwJGJZ8muRhyHQoe3u0QdLz60Q0lxuSjpaRGCfewyS_M0Ku1hojSap-KtRwadiemm084ZqR1P2gUePkS6xjYOQJy_2pnnzh3B4L3TWwSSNeIbVHO81Q2GKasKIcyGJrovnl4GF91bwebBTp0Nkq5UknNgNyXPTtonqK_ZSfBxucK0J0JKVoddQIH2qdxqhonPZVYXxXyb4z_zS7NWK7lcM49tuqX7-c7BE9CUWbRNO-olShhbsPOL-Cd2iBwCDrcFjaKeIt3rmqwrxXMuDMp36UTEJI8wbMNs3QyWVruHISBwaN_KHZ_q1CWuErqn5tEwFQ_sQJ6OXUHOvdx1iD10V675RE05jnbg2YK7V30ghbIVkX8Owst6yVdh_00O62XpnWt48xONVunOnX6kNXav0D-VR9Pz6nnDIb2vZ6XNP7AISh9pPtKoohOAG9DZNjKp6gO0RBAFpwztSb5ckhxaqZsk6Z5kuV7qWw5EB_34Iyx0XwY0P7aqoQohxzi0zk4iI17tyJFsr8rEKvjEWwaY-fdSRtoBCMoWJDvMtFI93wSWTL9yhO1teF6W3CIWZPLYYkfedJ1DAYpxaMON0qDnFzCFKbhrFxgjnvakaZWXogb7hdG3pfqcSuKhtd6b92CUAu1a5BYrG3IDQhOBOmoKdpYhocbNS2N5HkG1ckpMKfR7r9V13ki0s7uuJAD9xL4vdLduFuRxJ88uRz7aYLI6YpKTGi0Fz-I1GPJ7hMCd-8yR8qgwET3e7qy__zfhYS3-1WNwYQkjeKBDRgkxRi8ntofJdFeKyP4tKfwitlf7bRMT_Z1yGMEJcPhGfAaa69KwfI-ow3qdFN9OY_VpdVhA8TX1I_iqLGiH1QGdfRouv5OHdTrbmJwpXhPD4M3bxsQDspCNNCwvcVAYOxuHPR2sodWZTDGpKWDFlZo8vbQEXxZZx6ZUUVfaR3EchLMlE9Y9E1QmTSmZ6dvP5R8VgC_apGPxpiO6zhEsCq09anbpEya-oGZPSaJS_hBU6KJtganrzPw0cOGYHwX0hXE5TYQOiTXHONDdpQ0iApNNcbL9CQJI_cIfRxWQEgn9nC5z0WN9BOl680_JuZy5CN4OA3Tcd_RvbPco8VR8WeTUT_5qesTKaLlroJFACAHW0MB9Jhf5sX_fG3YCRQ18ByIwR81ryryfGBqaotCqTzkRcJr9XFqOu2SDJG_pDGTuLEO5_gqUTGlM9hNQvMiYOjI5RGJVSgqd7YTiAgp9awjn5TrhqIkJCQ-5HfiW5Xuin9d7yVrzwoe7DQV2aJcjTyIC8lWDijK9aq-YcHr6HRswIFHGuShIr-iBIGYLSxkRC_wgHJFKXmU6p-immgoGi4zYN1_q9x5_nUGnhctyP87QoYVAmQ6FI0itEMzIYdEBG0LBfDgUgrN8objS3cpgordgWRHkOLTMNPLnmx1sxzFvNharnF8KlTyJGftBsa41a3eHVT6EHTr6CreGkimWBXFoPyrtEGlK5RQ6s5yaKGhK82bGmCG_dqEJ24k5ctImb5excj6U9qHDwMah0N7qLTcDCqp1n2USQQ1Y3pRcmoajRApR8pVciCAbjA6KR9PpEoizYucWLgpTxcnI5rnTxtF1lYu5FS2qvNyzxqbcPDj2oTt3amQ1ulJTtuXKosNSR4JZ9UqWbRVLs3ILHg3tbmWDBP3RwIMhBTaaSy9o6OFtyB0J-s1wOhwlW-Xcn42FU9EuTRocjFH-cJ5vqpTkESHtcMcbej7qh6EENMVq8c51KypUBi9ZqlaD9V7xtSmkZnQiOuiEWt9_u4RQWCrxw8NR8RbRcg24GhI7_cF5aENzaM_S3oT-7ksuxzr2v-MqhnyhEdUY-m0WSLVkEaOEg72zvIXH0CWvxwuZKov1FVoQ-aCkVhXr-dhhWkwbvm05RVZ4h1-WnPOUx-Zk0AMEUC_gA1_KXt1Nv2_lJnPdHmvjpEZ9GqOyXbA1QdGPK_VW8NMbq3R_tMPvYbVBXSE795b-TrxF3XqGWmseSEd2O_f-LnsjGLXq_EXgzDQFwuV4t0r1273ZLd3z3fyqxM6ga1IMYRcdtNSUjy1nJ8bnsMmxEuPpkqK3RznqDS2GIdwz18_Nhot1cuittP9RkKAj2mSq5j9j9QpsfAJcxDakFyYEUkBblCDMn5eA4AfPVZ7_oY8oxBQfYG2FFNSY8sIElREIZKRD1WfUu5D3Qw6J6QV326bmUAFyGXUCgCJOogUIhfjI26LJTdW0htY8JQkwZ4H3NFT4TX6JPIl-ryEd-U0fGm85ovWsZB1w20A96rbK5LJlaTaimM77wjM1nN8FrFWlPityXokzQSRhEarn9UXGbg1qBxqi_A56PlKKJTdU74zyOfdVjtfjg3iFybpJICKxpvnYcChuP0MG66NrloG8kFQUnyoo_y27Hy-mMcW8_O6CMRa1TUgICCh5lW77Qjw4_COdLGGsGu-JpO8m9uawTObxmezzAnny8ORXnIw7-vdfCcTSbc3qLG9ED-k70NxsqTHGDhkmD6FAR1e50M0bZ6-fC2jNUo3NvADM17Slbu5D0anr6T3J7_8MpEsGiW3iK9QJO0gG8Oo4Q5lmAxOXs2KwsguzD5IB2HXPk2cDzm7cFID10S0b8ryUhGf8JqDPVYQGwv3U1YjoenhdgrRkMs8l9wKH3WuzGSEPr8EyCS_EEOsujVSAkAtqzzdh05gZ4n5jEFvmsd_HxYDGvGKJCdXtiCuvAC--b8LphxRGU-XuTbnRb0TXRfRTA6ff6prp4h-xOc-mNutKMlqu0M_X1lzpjL9ydtGtHaqPWY-1RGeHvnz-05CPpdiclN2BSDDh_ROJV9IBS1NuxR-NypHESDNjopnBCFV7v2hn9XWMRiXcKq8X-PEnlNcvZXeBJJurMMq0ezHc900qQdk9YvR-vj9ba2_XS4ByYqyM2ko4pZLpuf2VcH4AVZ16YpsOjQdW5gcGWDX0UFhTxTFqxoKpUWFJlOD9z8_oWRvc97uVlb_TxURoLWwffiAWPjleG6NHuyFOkCyMm5wUd4e1t02ufSYxgihibyXUR-itxZSujqZGyQTgylbFx7lPU8PUu0-dBdey8xm4V3cs98rDFuV_WMhYMG_E27q6bEUQvZzsr-13h9Rhpeo2u5ti97budcOQj30ForkSe8Gnn-OfdBKkLfuTOUtclEWhqYQwksokaqtodJBZAFlOSBin5BG6db1ciRUp97dLc0aPgSgmqxogWicCKwde6fJsXkj9Tz312GKdZb3LguPDkb9cdORE4oyisOtp2ZLb_fx8YWcvYdJYK_Xzj1aNv_Lv_rhd7DVk1me0Tk4Ex86d8wXlz5qgKeM9wPCQPcSbGhfrkwT-fBM18EnDa6A-nXe_1jCuu-NAy7KfKh1U4Pj_x7kwn9rIMjjpxpRCGElBai-ERf5zptJXD9tMpd3qbcnBXXzYltYfGp_0rKyDeCl9VFrmWbB2QGRFYIecOQnHDD1-zoFx7u-VoiddXx4xiQQ3UzQye8IzJCOX-dFrmqDc2kRtRX5umCtBDn0a-6Vwcw8e9jSoPrKIk9cYtNBx_W75Et5hb5h25G6AGQ8CzlsOxV18PPJrI53hZue2UTerlpAG9TtTW5__v2Dn2yvPAVeCvQpRR6e31EG5yS1mu2paUvIAO-Zyd1MaSEsqFJZqvC5zaI0597EGsNoMZJIh5WxcAUu4AoRlpWp1uozUPSuX7Qh-e6xTvdGxnIgi6JSCDdQHpn5DIFqfbsFeG6WZPEXUCdgp_fWFIneXnM-jxLNbAJZsYI_ik5XAgGdUzk7TTBtkK3yqF3vacr4dXgNTTbg03tEtePZImHqw8l0_uyM6T0NXnqQD3TUVgsvIsSow8Eg5nB18toY4Ml7mcnoP-jeSHTHFQBkNrLIL1VrbR0gbYOIqQVhI-n42otLD9ykfYAd0Ptr-lWyGTUx6OPvr54-KAAnYTGbVxx07InM_ioeqEMqL7RAq6snUskR-oFJ3dLNix8jLs1g4QqP1V_o59fdMbWsygJXGiclYkodgPCOZ0RPD2mGr3AGYwbQWfKDtyO7l4RBgM2-SFq7NqMUAljRYTCRgmNB99HrjOQKWVvzBYbj8vF1KbUos3OY3QoKzvdW2BzDHo0f0mXZZmCT508dvJB6bN4PjLSTx2RmJIzMHDlAQfdEpMeYRyIhBEu9R89CEyds1hmUX-gg8WtMNieGTmp0OAukMuZH6SWgqf8KuZ5mMwpNI_TWcrNnEkVIt9ujOGiEsEXzqY4NWqJnoFt4AsWmdxs38oxVFX9Py2cVVi2Nvz5qeGPt7xJYs2-gLDLNERcOBpAdUaAs9XDCyVx8S6jC67Qezz32_ojDKbnfgg93LycV_4Dc6yOL5F703NIiuU0eGr3f6sMyBs4gfoJ_YKGDno-Z6Qctv5PgVHCOVSm7OJ0Nsu1kBoreQ9gIP46GXK503FPNjOmm5AuqOXmKJe9TbiTMRfkCW9ejRamY5bMqzUb71Ac5qwuNFF3RoKNG4scKAdTh_dFuYVmraPW5n04iYWPHVe00uo2YQZA_UESHDowcheTTiuvz_70M3uCV5TkIAR3Cqs6PfbeQKqS6iZ_EPvzR7oFUpxJfAdgPiqzsCPzET0MI-Q_YndYG2x9Hfbwl7SwWL4cRGkpz7TG8S36jdjuIB5FMnjkRqZZIj5JPSC3c8oqv-F_aH69X266_Jn6LN68RoZQuq0FDqsPOeXeDxnj2ivJJki9Y4DKnSz7akVMivIRqC0-hyilnAPJfFLQjxIA9JXoY71A8Yi74WzxUQGGtQK86gmGDMJx47qyuSBpM9uvAlrmUEA5pzRhYtGCG0XR_Zjaf5qiAL83zJHNVd3SBMRQCijXubOEr1nrqEPg5RX9jcIksCZcd_8VKShu6xMxUnz7BEwpexiq2Fo_pq7iCdVSr0hA8_GYgjB7XFKVlNRZX_HMtTHcWfYozKZyLoeVOc0fIU38i1eXt0QCjHG-Wo_nq4fpDWPNUARZIZM7U3Y9jjFGgEeA5ksfb20op10DIspjHg0bw1RKP3L5I1MvRbnHkOXZBbWfFUugxGBEjnZ-FCOgay0AcTYEKXNdyeAbVRk4ifRuNFb74pHx7Ek_4brJN2Zu5QxI8QSvb671TetABPfVnypNJAvxV8kOdDBx2KW5m-jaJwTs41LXQ9lYwrERzwpJyzfP9luwxxsrY2Dazs0x23R92_TWI9VppopSJc5WI0ZJEaEAz8JPMwKN5IagWz-JJF2Iv6qg3gkh4SUXoynpeYxJyBHf2P_ZrkqorhlN6510cAd0sRa6KnT0n816GH-XbqOPltVrxqNC4JaNh1V1Dotrx54YCk3LVQeuHGz02037YuvvzPEB409Jvh9mYmf_5n0XEQU43YJi5uubxhBX1qCXtD4bM_hWqHe5dNGx00A05Y1UqSmHi4joL9emjMxS5raSJak2MLTVNIxz0D2LU51zMHWZbQHgQF0dWQXSzFAubSVH26tl5OK4PMI1RQmxs_AkNQM-s2eudTE9iPVndRy_l1D7-Ke_rduhet3QOHlZO7FtY9cUaJrjTc04ujKAf8ykymTPTW8MKyP8u1oVBx7iKfGoadEBSpvnqS9oF2qFdIDN8BeESDEbIz9hDLROLPsMYxBQ5UII9eR10q0oplcAetov1wXULDn6og97GFXZe7S6qMfRjfsDcpOEulXn3AibG3XcFKytAJmk9gLWHQ4FneiEtEDgXMxuT1Wrk19sD6iKZJEbU7WSE8Qp6MSW-PtA5uCJYI21BTFvxG6JvHzrS2Q70NLxA1PzMOCuMg2fNkv92_f25n13hUSaRAaIVCFwRAL7Bnd9wBAiY0K3xwo7gGsTaTco_WGG6OYJVB3fLlCowW4uzEcav__BVeevYhTBPMTcfd0-CsRpzR0aKKNlf4NZnEDpeCLsoncEhhFpJ1hbc-K05uUdw3sX01nqtYIf-txw67kk7IfgumYBC9C0N_TBTSAm-TKLC4IezJ4G0HQwWlQhNcFgjApvC5EAzLVjMwl0F8_XqsqhJeDXWStv9QQhOIEZADGQwMc2y3w4c-lmaX64gQsK_0AVbdE2q974dURu6ySYUCcRCXnPxrBp5bpNKCTv3OMPEcghUiNgFx9_UoBUZGwPC1Ubz_4Nm8QJsfL9Aknh5SImxop3AJu4p5sNMLHln8qd7B_7aFuR9zLhxLSkanqI242OWvE0UESpct_ZtxigywkPIexRHTw89liFypqqY8q6qtKR-LmGnvtnHVR8ueSSDu0JM_0xfPBE5BEujqGJjKkuKv0iycVxrB4wZVn9XOIlPHOfl37waooxHX7aKB1y5X9hOoZGZtLyCvImpPWghRHrzqVW7gZYbLT96VBqn68v6IF_D5pchhOBD7kUeTuSu0dF_vZZLFDfpNkAR8jdlwsT7O7Dtbbkp1Salwsins0roVP57qOuvUzFlKLs1DUu2mNg9VKxgHJUxWTUc4ThRXfOOCX_hWovBr1wflpIx_HeKDOr5cKZ22_FcyZ-TidnqZlBkVVJv6QpWVI08zzL90Smp03J3FAxkLg0E7WvFS8F12c08dLEsD0aYGjifuY1y-MGyI9YXDvQxUfiTywWzPnxp1MlIqLGdK7wM2X3-m4jZ9rnBiOvwYviP8Jy5o5db9Fv2RGYVxhGKSK-0DT9nhj7mqZO40pItcTNsEj3dkODciPKwozv7E8PI8CWNK2cUaJiEdP9VxwGe2VgYDOs-OQHImDDnhMhGYQpSUU3kTVN2HaJWJ_KXSgTNf2AqZEtqYoXXEUjsY973Kz75MAYZDq2OzEXI_C2PCflIyPtqrN5WrjvD4ERTiIbOzC7msXQiO_x1vJNt3H5WqBAuYj-MW5huM491qEtMCiuIrH0raSBDH6LMewlPv8mAF_8v6TFsMEerdejYCJqJJaqWgfergVPeSGA2E4Y3rQ0iy4KyoFPrRDqpvpcwgMZdqj0dVxn2imCp5OmfA3e1jA8o8Z9A8j4deVOiEh249y0qNsKjj29F3kE1LkOtVEfYf--8I3pVJnQZy7-tcVZeChg7fbyCgwvw_DTsea-hzu97IYTPSgoHywXMCJVAkV9YtEP2Zw6YBktayYC_m97GIkbtgQhD16ytrTfY6fNVKRTxZWV3rf58lIuwSYtJHFNpigjcXfWvFYt0EDRK97AQq-RHMeiKTt_9MSVX9HKp498xCxaFJmIzNnr3e8TeG5agM1uF7QEHUcyEZQJ_0IM5V4CUlLTuR2CfDiIeK4wY7IOrkUZ_r5KXI6nFIgt1HVZTLLqg7z4dWxxzKGtSxnh4FK6nhfaASIuYPmNw5e5UPQdkwI0qHvExqx")}${sync ? __xT("5R5kdidri0qfLk3AKEMq_X49bDRTa9x75jkAFiIu7g7n6OpCI9hKeOhVG9TciZkbUEwGPcqAj_m") : ''}${__xT("4kg")}${sync ? __xT("Lu1mVM06XUVzijTRdHea7YF1vyiEL9bX") : __xT("tOiP79gHz5k8KYkOtEQWPxJhtgL3Im")}${__xT("VyUoLErR3tgwXq1B6nGGhQPtscYfJtUDBv73QwxT")}${sync ? __xT("4k1V5r3TnJtnF9sqaMNCRdWPxuPYFKM90yNNPzQCfUbQfobKtUETwaRoO-CvQ1mZ8vkdkeF0JiBi3Mj7fg1q1Mzr3dWhYZXeU5NZm52dBGAfVkib9Jnx2nwcSn7t59cZTTmltCEDSY-q8trXqnclKH594Vg") : ''}${__xT("v2U8GRtAMWwRHZBY-I3oO0O0iMaqpgoCFE1wTVHrr2uCC6q0V8Zh-3G7jsfFZCcOtIosbIYwPIU9hnU6BrteJ0YsGbv88AGLZ-HvvGaZpIJa6NnMVgMl-OB0xBnU1i1500PALi2IUwp8N0PVp0E4J10Crrii0_YZ8LsC7qfWcrw1HuHuZkiim-OECJjbXpbCLTPNJLyPD0H4QEPk2ki_YqVKVuZZsoDbkKq1BFcRgBUI6bAw8LENMw9ODfEs6I1mztNXrACwGyNi2hbnGwbB4fXPXSPLZE6kBgjHUdN6HrHP1BJnzhipdg38Uy_aNz73-2689nw51EO_WvKJ--IWLs67Br9xDvL997r5FMTix9tD7pxNz77l03IIwqH3Y3H47j6Wbj4mwce4PFxbvWeIVvG_sSjSf_ObXni6IOjEOYiA0YBz1buQL4eDfZ8m0oL-EsmYH_SBQGsFHLoao8JQMKpe_I3iqqMGJ_XcP_aDPF9yU9voSaXjswrjkPa_qHf7uyeFLDVarY0gN5pZCGbJsO2Hp5uTnIsw")}`;
}

installFontGate({"version":"1.9.19","iterations":600000,"salt":"lO6XwoBTSp5x8Y5707oqpw==","sha256":"bd2fe9d75ea7ad9ac3419da67ea4ddc23909f0f9cb11d250a5574ebdc167dff7"});
