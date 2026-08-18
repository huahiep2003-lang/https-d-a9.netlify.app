import * as asn1js from "asn1js";
import * as pkijs from "pkijs";
import "./styles.css";

type Identity = {
  privateKey: CryptoKey;
  certificate: pkijs.Certificate;
  chain: pkijs.Certificate[];
};

const $ = <T extends HTMLElement>(sel: string) => document.querySelector(sel) as T;

const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = `
<div class="app-shell">
  <header class="topbar">
    <div class="brand-mark">T</div>
    <div>
      <h1>_TanTaiWeak_TrumFileIosAdr</h1>
      <p>Tạo & ký hồ sơ iOS</p>
    </div>
    <div class="verify-badge"><strong>Xác thực Bởi:</strong><span>_TanTaiWeak_TrumFileIosAdr</span><b>✓ ĐÃ XÁC MINH</b></div>
  </header>

  <main>
    <section class="card section-card">
      <div class="section-title"><span class="step">1</span><span>THÔNG TIN CHUNG</span></div>
      <label>Tên hiển thị hồ sơ
        <input id="profileTitle" type="text" value="Hồ sơ cấu hình _TanTaiWeak_TrumFileIosAdr" />
      </label>
      <label>Mô tả
        <input id="profileDescription" type="text" value="Được tạo bằng _TanTaiWeak_TrumFileIosAdr" />
      </label>
      <label>Tổ chức
        <input id="profileOrg" type="text" value="TanTaiWeak" />
      </label>
      <label>Định danh (identifier)
        <input id="profileIdentifier" type="text" value="com.tantaiweak.trumfile.proflie" />
      </label>
    </section>

    <section class="card section-card">
      <div class="section-title row-title">
        <span><span class="step">2</span> CHỌN PAYLOAD</span>
        <span id="payloadCount">0 đã chọn</span>
      </div>

      <button class="payload-row" data-payload="wifi">
        <span class="payload-icon">⌁</span><span>Wi-Fi</span><span class="radio"></span>
      </button>
      <button class="payload-row" data-payload="vpn">
        <span class="payload-icon">♙</span><span>VPN (L2TP)</span><span class="radio"></span>
      </button>
      <button class="payload-row" data-payload="restrictions">
        <span class="payload-icon">⊘</span><span>Giới hạn thiết bị</span><span class="radio"></span>
      </button>
      <button class="payload-row" data-payload="webclip">
        <span class="payload-icon">▧</span><span>Web Clip</span><span class="radio"></span>
      </button>
      <button class="payload-row" data-payload="passcode">
        <span class="payload-icon">♙</span><span>Chính sách mã khoá</span><span class="radio"></span>
      </button>
    </section>

    <section class="card section-card">
      <div class="section-title"><span class="step">3</span><span>HỒ SƠ CẦN KÝ</span></div>
      <label class="upload-box">
        <input id="profile" type="file" accept=".mobileconfig,.xml,application/xml,text/xml" />
        <span class="upload-icon">↑</span>
        <strong>Chọn file .mobileconfig / .xml</strong>
        <span class="muted" id="profileName">Chưa chọn file</span>
      </label>
    </section>

    <section class="card section-card">
      <div class="section-title"><span class="step">4</span><span>CHỨNG CHỈ KÝ</span></div>
      <div class="tabs">
        <button class="tab active" data-mode="self">Tự tạo</button>
        <button class="tab" data-mode="p12">P12 / PFX</button>
        <button class="tab" data-mode="pem">PEM</button>
      </div>

      <div id="selfPanel">
        <div class="grid">
          <label>Common Name
            <input id="cn" type="text" value="_TanTaiWeak_TrumFileIosAdr" />
          </label>
          <label>Tổ chức
            <input id="org" type="text" value="TanTaiWeak" />
          </label>
          <label>Số năm hiệu lực
            <input id="years" type="number" value="1" min="1" max="20" />
          </label>
        </div>
      </div>

      <div id="p12Panel" class="hidden">
        <label>File .p12 / .pfx
          <input id="p12" type="file" accept=".p12,.pfx,application/x-pkcs12" />
        </label>
        <label>Mật khẩu
          <input id="p12pass" type="password" autocomplete="off" />
        </label>
      </div>

      <div id="pemPanel" class="hidden">
        <div class="grid">
          <label>Certificate .pem / .crt
            <input id="pemCert" type="file" accept=".pem,.crt,.cer" />
          </label>
          <label>Private key .pem / .key
            <input id="pemKey" type="file" accept=".pem,.key" />
          </label>
        </div>
      </div>

      <button id="prepare" class="wide secondary">NẠP CHỨNG CHỈ</button>
      <div id="identityStatus" class="status">Chưa có signing identity.</div>
    </section>

    <section class="card section-card">
      <div class="section-title"><span class="step">5</span><span>THÔNG TIN KÝ</span></div>
      <div id="signerInfo" class="info">
        <div>Người ký</div><div>—</div>
        <div>Tổ chức</div><div>TanTaiWeak</div>
        <div>Thuật toán</div><div>RSA-2048 / SHA-256</div>
        <div>Hết hạn</div><div>—</div>
        <div>SHA-256 cert</div><div class="finger">—</div>
      </div>
      <button id="sign" class="wide primary" disabled>KÝ HỒ SƠ</button>
      <div id="signStatus" class="status">Chưa ký.</div>
    </section>

    <section id="resultCard" class="card section-card hidden">
      <div class="section-title"><span class="step">✓</span><span>KẾT QUẢ</span></div>
      <div class="signed-banner">
        <div><span>Signed by</span> <strong id="signedByResult">_TanTaiWeak_TrumFileIosAdr</strong></div>
        <div class="trust-note">Self-signed certificate · Cài và tin cậy certificate trên thiết bị để iOS xác định trạng thái trust.</div>
      </div>
      <div class="status ok">✓ Hồ sơ đã được ký CMS/PKCS#7.</div>
      <div class="actions">
        <button id="downloadProfile" class="primary">TẢI .MOBILECONFIG</button>
        <button id="downloadCert" class="secondary">TẢI .CER</button>
      </div>
    </section>
  </main>

  <footer>_TanTaiWeak_TrumFileIosAdr · Xử lý hoàn toàn trên thiết bị</footer>
</div>
      <section class="card support-card">
        <div class="section-title">HỖ TRỢ ADMIN</div>
        <div class="support-grid">
          <a class="support-btn zalo" href="https://zalo.me/0829912998" target="_blank" rel="noopener">
            <span class="support-icon">Z</span>
            <span><b>Zalo Admin</b><small>0829912998</small></span>
          </a>
          <a class="support-btn tiktok" href="https://www.tiktok.com/@support.ttaitrumfiles" target="_blank" rel="noopener">
            <span class="support-icon">♪</span>
            <span><b>TikTok Support</b><small>@support.ttaitrumfiles</small></span>
          </a>
        </div>
      </section>
`;

let mode: "self" | "p12" | "pem" = "self";
let profileBytes: ArrayBuffer | null = null;
let identity: Identity | null = null;
let signedBytes: ArrayBuffer | null = null;
let certBytes: ArrayBuffer | null = null;

const cryptoEngine = pkijs.getCrypto(true);

function setStatus(el: HTMLElement, text: string, ok = false) {
  el.textContent = text;
  el.className = `status ${ok ? "ok" : ""}`;
}

function bufHex(data: ArrayBuffer): string {
  return [...new Uint8Array(data)].map(b => b.toString(16).padStart(2, "0")).join("");
}

function fingerprint(data: ArrayBuffer): Promise<string> {
  return crypto.subtle.digest("SHA-256", data).then(bufHex);
}

function pemToDer(pem: string, label?: string): ArrayBuffer[] {
  const re = /-----BEGIN ([^-]+)-----([\s\S]*?)-----END \1-----/g;
  const out: ArrayBuffer[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(pem))) {
    if (label && m[1] !== label) continue;
    const b64 = m[2].replace(/\s+/g, "");
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    out.push(bytes.buffer);
  }
  return out;
}

function subjectValue(cert: pkijs.Certificate, oid: string): string {
  const item = cert.subject.typesAndValues.find(x => x.type === oid);
  return item ? String((item.value as any).valueBlock?.value ?? "") : "";
}

function certSummary(cert: pkijs.Certificate, fp: string) {
  return {
    cn: subjectValue(cert, "2.5.4.3") || "(không có CN)",
    org: subjectValue(cert, "2.5.4.10") || "(không có Organization)",
    expires: cert.notAfter.value.toLocaleString(),
    fp
  };
}

async function createSelfSigned(cn: string, org: string, years: number): Promise<Identity> {
  const params = pkijs.getAlgorithmParameters("RSASSA-PKCS1-v1_5", "generateKey");
  if ("hash" in params.algorithm) (params.algorithm as any).hash = { name: "SHA-256" };
  const keys = await crypto.generateKey(params.algorithm, true, params.usages);

  const cert = new pkijs.Certificate();
  cert.version = 2;
  cert.serialNumber = "01" + crypto.getRandomValues(new Uint8Array(8)).reduce((s, b) => s + b.toString(16).padStart(2, "0"), "");
  cert.subject.typesAndValues = [
    new pkijs.AttributeTypeAndValue({ type: "2.5.4.3", value: new asn1js.Utf8String({ value: cn }) }),
    new pkijs.AttributeTypeAndValue({ type: "2.5.4.10", value: new asn1js.Utf8String({ value: org }) })
  ];
  cert.issuer.typesAndValues = cert.subject.typesAndValues.slice();

  const now = new Date();
  const after = new Date(now);
  after.setUTCFullYear(after.getUTCFullYear() + years);
  cert.notBefore.value = now;
  cert.notAfter.value = after;

  cert.extensions = [];
  const kuBits = new Uint8Array([0x80]); // digitalSignature
  const ku = new asn1js.BitString({ valueHex: kuBits.buffer });
  cert.extensions.push(new pkijs.Extension({
    extnID: "2.5.29.15",
    critical: true,
    extnValue: ku.toBER(false),
    parsedValue: ku
  }));
  const bc = new pkijs.BasicConstraints({ cA: false });
  cert.extensions.push(new pkijs.Extension({
    extnID: "2.5.29.19",
    critical: true,
    extnValue: bc.toSchema().toBER(false),
    parsedValue: bc
  }));

  await cert.subjectPublicKeyInfo.importKey(keys.publicKey);
  await cert.sign(keys.privateKey, "SHA-256");

  return { privateKey: keys.privateKey, certificate: cert, chain: [cert] };
}

async function parsePemIdentity(certFile: File, keyFile: File): Promise<Identity> {
  const certPem = await certFile.text();
  const keyPem = await keyFile.text();
  const certDers = pemToDer(certPem, "CERTIFICATE");
  if (!certDers.length) throw new Error("Không tìm thấy CERTIFICATE trong file PEM.");

  const parsedCerts = certDers.map(der => pkijs.Certificate.fromBER(der));
  const keyDerCandidates = [
    ...pemToDer(keyPem, "PRIVATE KEY"),
    ...pemToDer(keyPem, "RSA PRIVATE KEY")
  ];
  if (!keyDerCandidates.length) throw new Error("Không tìm thấy private key PEM.");

  let privateKey: CryptoKey | null = null;
  for (const der of keyDerCandidates) {
    try {
      if (keyPem.includes("BEGIN PRIVATE KEY")) {
        privateKey = await crypto.subtle.importKey(
          "pkcs8", der,
          { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
          false, ["sign"]
        );
      } else {
        // Convert PKCS#1 RSA key to PKCS#8 by using PKI.js PrivateKeyInfo.
        const rsa = pkijs.RSAPrivateKey.fromBER(der);
        const pki = new pkijs.PrivateKeyInfo({
          version: 0,
          privateKeyAlgorithm: new pkijs.AlgorithmIdentifier({
            algorithmId: "1.2.840.113549.1.1.1",
            algorithmParams: new asn1js.Null()
          }),
          privateKey: new asn1js.OctetString({ valueHex: rsa.toSchema().toBER(false) })
        });
        privateKey = await crypto.subtle.importKey(
          "pkcs8", pki.toSchema().toBER(false),
          { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
          false, ["sign"]
        );
      }
      break;
    } catch {}
  }
  if (!privateKey) throw new Error("Không import được private key. Chỉ hỗ trợ RSA PKCS#8/PKCS#1.");

  return { privateKey, certificate: parsedCerts[0], chain: parsedCerts };
}

async function parseP12Identity(file: File, password: string): Promise<Identity> {
  const raw = await file.arrayBuffer();
  const pfx = pkijs.PFX.fromBER(raw);
  const pass = new TextEncoder().encode(password).buffer;
  await pfx.parseInternalValues({ password: pass, checkIntegrity: true }, cryptoEngine);

  const auth = pfx.parsedValue?.authenticatedSafe;
  if (!auth) throw new Error("Không đọc được AuthenticatedSafe của P12/PFX.");

  const certs: pkijs.Certificate[] = [];
  let privateKeyInfo: pkijs.PrivateKeyInfo | undefined;

  for (const ci of auth.safeContents) {
    try {
      await ci.parseInternalValues({ safeContents: true }, cryptoEngine);
    } catch {}
    const safe = ci.parsedValue;
    const bags = safe?.safeBags ?? [];
    for (const bag of bags) {
      if (bag.bagId === "1.2.840.113549.1.12.10.1.3") {
        const certBag = bag.bagValue as pkijs.CertBag;
        try { await certBag.parseInternalValues({}, cryptoEngine); } catch {}
        const certDer = certBag.parsedValue?.value;
        if (certDer) certs.push(pkijs.Certificate.fromBER(certDer));
      }
      if (bag.bagId === "1.2.840.113549.1.12.10.1.2") {
        const keyBag = bag.bagValue as pkijs.PKCS8ShroudedKeyBag;
        await keyBag.parseInternalValues({ password: pass }, cryptoEngine);
        privateKeyInfo = keyBag.parsedValue;
      }
      if (bag.bagId === "1.2.840.113549.1.12.10.1.1") {
        privateKeyInfo = bag.bagValue as pkijs.PrivateKeyInfo;
      }
    }
  }

  if (!privateKeyInfo) throw new Error("P12/PFX không chứa private key RSA.");
  if (!certs.length) throw new Error("P12/PFX không chứa certificate.");

  const privateKey = await crypto.subtle.importKey(
    "pkcs8",
    privateKeyInfo.toSchema().toBER(false),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false, ["sign"]
  );

  return { privateKey, certificate: certs[0], chain: certs };
}

async function makeCms(payload: ArrayBuffer, id: Identity): Promise<ArrayBuffer> {
  const signedData = new pkijs.SignedData({
    encapContentInfo: new pkijs.EncapsulatedContentInfo({
      eContentType: pkijs.ContentInfo.DATA,
      eContent: new asn1js.OctetString({ valueHex: payload })
    }),
    signerInfos: [
      new pkijs.SignerInfo({
        sid: new pkijs.IssuerAndSerialNumber({
          issuer: id.certificate.issuer,
          serialNumber: id.certificate.serialNumber
        })
      })
    ],
    certificates: id.chain
  });

  await signedData.sign(id.privateKey, 0, "SHA-256");

  const contentInfo = new pkijs.ContentInfo({
    contentType: pkijs.ContentInfo.SIGNED_DATA,
    content: signedData.toSchema(true)
  });

  return contentInfo.toSchema().toBER(false);
}

function refreshSignerInfo(fp: string) {
  if (!identity) return;
  const s = certSummary(identity.certificate, fp);
  const values = $("#signerInfo").children;
  values[1].textContent = s.cn;
  values[3].textContent = s.org;
  values[5].textContent = "RSA-2048 / SHA-256";
  values[7].textContent = s.expires;
  values[9].textContent = s.fp;
}


const selectedPayloads = new Set<string>();
document.querySelectorAll<HTMLButtonElement>(".payload-row").forEach(btn => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.payload!;
    if (selectedPayloads.has(key)) {
      selectedPayloads.delete(key);
      btn.classList.remove("selected");
    } else {
      selectedPayloads.add(key);
      btn.classList.add("selected");
    }
    $("#payloadCount").textContent = `${selectedPayloads.size} đã chọn`;
  });
});

document.querySelectorAll<HTMLButtonElement>(".tab").forEach(btn => {
  btn.addEventListener("click", () => {
    mode = btn.dataset.mode as typeof mode;
    document.querySelectorAll(".tab").forEach(x => x.classList.remove("active"));
    btn.classList.add("active");
    $("#selfPanel").classList.toggle("hidden", mode !== "self");
    $("#p12Panel").classList.toggle("hidden", mode !== "p12");
    $("#pemPanel").classList.toggle("hidden", mode !== "pem");
  });
});

$("#profile").addEventListener("change", async () => {
  const f = ($("#profile") as HTMLInputElement).files?.[0];
  if (!f) return;
  profileBytes = await f.arrayBuffer();
  $("#profileName").textContent = `${f.name} — ${f.size.toLocaleString()} bytes`;
  setStatus($("#signStatus"), "Đã nạp hồ sơ. Chưa ký.");
});

$("#prepare").addEventListener("click", async () => {
  const out = $("#identityStatus");
  try {
    setStatus(out, "Đang xử lý chứng chỉ…");
    if (mode === "self") {
      const cn = ($("#cn") as HTMLInputElement).value.trim();
      const org = ($("#org") as HTMLInputElement).value.trim() || "TanTaiWeak";
      const years = Number(($("#years") as HTMLInputElement).value);
      if (!cn) throw new Error("Hãy nhập Common Name.");
      if (!Number.isInteger(years) || years < 1) throw new Error("Số năm hiệu lực không hợp lệ.");
      identity = await createSelfSigned(cn, org, years);
    } else if (mode === "p12") {
      const f = ($("#p12") as HTMLInputElement).files?.[0];
      if (!f) throw new Error("Hãy chọn file P12/PFX.");
      identity = await parseP12Identity(f, ($("#p12pass") as HTMLInputElement).value);
    } else {
      const cf = ($("#pemCert") as HTMLInputElement).files?.[0];
      const kf = ($("#pemKey") as HTMLInputElement).files?.[0];
      if (!cf || !kf) throw new Error("Hãy chọn cả certificate và private key.");
      identity = await parsePemIdentity(cf, kf);
    }

    certBytes = identity.certificate.toSchema().toBER(false);
    const fp = await fingerprint(certBytes);
    refreshSignerInfo(fp);
    setStatus(out, "✓ Signing identity đã sẵn sàng.", true);
    $("#sign").disabled = false;
  } catch (e) {
    identity = null;
    $("#sign").disabled = true;
    setStatus(out, `Lỗi: ${e instanceof Error ? e.message : String(e)}`);
  }
});

$("#sign").addEventListener("click", async () => {
  try {
    if (!profileBytes) throw new Error("Chưa chọn hồ sơ.");
    if (!identity) throw new Error("Chưa nạp signing identity.");

    setStatus($("#signStatus"), "Đang chuẩn bị hồ sơ và tạo CMS/PKCS#7…");
    // iOS "Signed by" comes from the actual signer certificate embedded in CMS.
    // Do not fake an Apple trust/Verified status in plist metadata.
    signedBytes = await makeCms(profileBytes, identity);
    if (!certBytes) certBytes = identity.certificate.toSchema().toBER(false);

    $("#resultCard").classList.remove("hidden");
    setStatus($("#signStatus"), `✓ Ký thành công.\nCMS size: ${signedBytes.byteLength.toLocaleString()} bytes`, true);
  } catch (e) {
    setStatus($("#signStatus"), `Lỗi: ${e instanceof Error ? e.message : String(e)}`);
  }
});

// Download only from direct user click handlers.
$("#downloadProfile").addEventListener("click", () => {
  if (!signedBytes) return;
  const url = URL.createObjectURL(new Blob([signedBytes], { type: "application/x-apple-aspen-config" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "signed.mobileconfig";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

$("#downloadCert").addEventListener("click", () => {
  if (!certBytes) return;
  const url = URL.createObjectURL(new Blob([certBytes], { type: "application/x-x509-ca-cert" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "TanTaiWeak-signer.cer";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
