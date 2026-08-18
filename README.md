# TanTaiWeak Mobileconfig Signer

Web app client-side để ký `.mobileconfig`/`.xml` bằng CMS/PKCS#7.

## Đặc điểm

- Không có backend.
- Không upload hồ sơ, certificate, private key hoặc mật khẩu lên server.
- RSA 2048 + SHA-256.
- Self-signed X.509, mặc định Organization = `TanTaiWeak`, 1 năm.
- P12/PFX + password.
- PEM/CRT + PEM/KEY.
- CMS `SignedData` với plist gốc được encapsulate.
- Có certificate chain trong CMS khi nguồn chứng chỉ cung cấp chain.
- Download chỉ xảy ra trong handler của nút người dùng.

## Chạy

```bash
npm install
npm run dev
```

Build production:

```bash
npm run build
```

Thư mục `dist/` là static site; có thể phục vụ bằng bất kỳ static host nào hoặc mở qua local static server.

## Lưu ý

Self-signed certificate là certificate tự ký, không tự trở thành certificate được hệ điều hành/Apple tin cậy. "CMS signature hợp lệ" và "certificate được trust" là hai vấn đề khác nhau.

Ứng dụng giữ toàn bộ dữ liệu mật mã trong memory của tab. Khi đóng tab, dữ liệu đó mất.

Nên kiểm thử output trên các phiên bản iOS/macOS mục tiêu trước khi dùng thực tế. Apple không cam kết format nội bộ của mọi loại profile sẽ không thay đổi.


Default profile identifier: `com.tantaiweak.trumfile.proflie`.

## Self-signed signer identity

Khi dùng Self-signed, Common Name của certificate là `_TanTaiWeak_TrumFileIosAdr`. CMS nhúng certificate đó, nên "Signed by" lấy từ certificate thật. Trạng thái trust/Verified do iOS quyết định dựa trên trust store của thiết bị; công cụ không giả lập trạng thái đó.
