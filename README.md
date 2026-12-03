# BÀI TẬP LỚN – LẬP TRÌNH WEB

**Xây dựng hạ tầng triển khai đa tên miền và tích hợp dịch vụ API**

Báo cáo bài tập lớn học phần Lập trình Web

Dự án `BTL_Web_HoangTruongPhuc`

Hoàng Trường Phúc · K59KMT

Tháng 12 năm 2026

---

## Thông tin sinh viên

| Thông tin | Nội dung |
| --- | --- |
| Họ và tên | Hoàng Trường Phúc |
| Mã sinh viên | K235480106055 |
| Lớp | K59KMT |
| Ngành | Kỹ thuật máy tính |
| Học phần | Lập trình Web |
| Tài khoản GitHub | htphuc-dev |

## Mục lục

- [Chương 1. Xây dựng hạ tầng máy chủ và triển khai đa tên miền](#chuong-1)
  - [1.1. Giới thiệu bài toán](#muc-1-1)
  - [1.2. Công nghệ và kiến trúc hệ thống](#muc-1-2)
  - [1.3. Thiết lập môi trường phát triển](#muc-1-3)
  - [1.4. Triển khai các dịch vụ Docker](#muc-1-4)
  - [1.5. Cấu hình Nginx Virtual Host](#muc-1-5)
  - [1.6. Xây dựng hai website độc lập](#muc-1-6)
    - [1.6.1. Student Portfolio](#muc-1-6-1)
    - [1.6.2. Personal Finance](#muc-1-6-2)
  - [1.7. Triển khai website ra Internet](#muc-1-7)
  - [1.8. Kiểm thử MariaDB và phpMyAdmin](#muc-1-8)
  - [1.9. Kiểm thử và đánh giá bài tập 1](#muc-1-9)
  - [1.10. Tổng kết và bài học kinh nghiệm](#muc-1-10)
- [Chương 2. Xây dựng và tích hợp dịch vụ API](#chuong-2)
  - [2.1. Giới thiệu bài toán](#muc-2-1)
  - [2.2. Phân tích và thiết kế thuật toán](#muc-2-2)
  - [2.3. Thiết kế RESTful API](#muc-2-3)
  - [2.4. Xây dựng Backend API bằng Node-RED](#muc-2-4)
    - [2.4.1. Flow phân tích thu chi](#muc-2-4-1)
    - [2.4.2. Flow lưu trữ MariaDB](#muc-2-4-2)
  - [2.5. Cấu hình Nginx Reverse Proxy](#muc-2-5)
  - [2.6. Tích hợp API vào Personal Finance](#muc-2-6)
  - [2.7. Kiểm thử và đánh giá bài tập 2](#muc-2-7)
    - [2.7.1. Kiểm thử API trả về dữ liệu JSON](#muc-2-7-1)
    - [2.7.2. Kiểm thử chức năng phân tích chi tiêu](#muc-2-7-2)
    - [2.7.3. Kiểm thử chức năng cảnh báo ngân sách](#muc-2-7-3)
    - [2.7.4. Kiểm thử xử lý dữ liệu không hợp lệ](#muc-2-7-4)
    - [2.7.5. Kiểm thử lưu trữ dữ liệu trong MariaDB](#muc-2-7-5)
    - [2.7.6. Kiểm tra kết nối Frontend và Backend bằng Chrome DevTools](#muc-2-7-6)
    - [2.7.7. Nhận xét kết quả kiểm thử](#muc-2-7-7)
  - [2.8. Tổng kết và bài học kinh nghiệm](#muc-2-8)
- [Kết luận](#ket-luan)
- [Thông tin mã nguồn và triển khai](#ma-nguon)
- [Hướng dẫn khởi chạy project](#khoi-chay)
- [Tài liệu tham khảo](#tai-lieu)

<a id="chuong-1"></a>

## CHƯƠNG 1. XÂY DỰNG HẠ TẦNG MÁY CHỦ VÀ TRIỂN KHAI ĐA TÊN MIỀN

<a id="muc-1-1"></a>

### 1.1. Giới thiệu bài toán

Bài tập 1 yêu cầu triển khai hai website độc lập trên cùng một hệ thống máy chủ và truy cập mỗi website bằng một tên miền riêng. Student Portfolio giới thiệu hồ sơ cá nhân, kỹ năng và dự án. Personal Finance chuẩn bị giao diện cho chức năng phân tích chi tiêu ở bài tập 2. Docker Compose cho phép khai báo các dịch vụ trong cùng một tệp và khởi động theo từng giai đoạn.

<a id="muc-1-2"></a>

### 1.2. Công nghệ và kiến trúc hệ thống

Cả hai website được viết bằng HTML, CSS và JavaScript. Khi truy cập tên miền qua HTTPS, yêu cầu từ trình duyệt đi qua Cloudflare Tunnel đến Cloudflared. Cloudflared chuyển tiếp yêu cầu đến Nginx qua mạng Docker `web`. Nginx dựa vào tên miền để chọn Virtual Host, tức cấu hình phục vụ riêng cho Student Portfolio hoặc Personal Finance.

Với Personal Finance, Nginx chuyển yêu cầu API cho Node-RED qua mạng `api`. Node-RED xử lý việc phân tích và dùng mạng `database` để đọc hoặc lưu dữ liệu trong MariaDB. phpMyAdmin dùng cùng mạng `database` để xem bảng và chạy truy vấn kiểm tra.

<a id="muc-1-3"></a>

### 1.3. Thiết lập môi trường phát triển

**Bước 1. Chuẩn bị Ubuntu trên WSL2.** Ubuntu trên WSL2 cung cấp terminal Linux trong môi trường Windows 11. Sau khi thiết lập, kiểm tra cột `VERSION` trong PowerShell để xác nhận Ubuntu chạy ở chế độ WSL2. Lệnh cài đặt dưới đây dùng khi máy chưa có Ubuntu.

```powershell
wsl --install -d Ubuntu
wsl --list --verbose
```

**Bước 2. Kết nối Docker Desktop với Ubuntu.** Bật tích hợp Ubuntu tại **Settings → Resources → WSL Integration** trong Docker Desktop. Sau đó, mở terminal Ubuntu và kiểm tra Docker Engine cùng Docker Compose để xác nhận có thể quản lý container ngay trong môi trường Linux.

```bash
cat /etc/os-release
uname -r
docker version
docker compose version
```

**Bước 3. Tạo cấu trúc project và mở VS Code.** Mã nguồn được lưu trong hệ thống tệp Ubuntu, với thư mục riêng cho mỗi website, Nginx, Node-RED và cơ sở dữ liệu. Mở project bằng `code .` với extension **WSL** để sửa mã và chạy các lệnh Docker trong cùng môi trường.

```bash
mkdir -p ~/projects/BTL_Web_HoangTruongPhuc
cd ~/projects/BTL_Web_HoangTruongPhuc
mkdir -p website1 website2 nginx/conf.d nodered database/init
mkdir -p cloudflared images/bai1 images/bai2
code .
```

```text
BTL_Web_HoangTruongPhuc/
├── website1/                  Portfolio, CSS, JavaScript, icon SVG
├── website2/                  Personal Finance, CSS, JavaScript
├── nginx/                     nginx.conf và conf.d/
├── nodered/flows.json          Hai flow của bài tập 2
├── database/init/init.sql      Lược đồ và dữ liệu mẫu
├── cloudflared/               Thư mục cấu hình dự kiến
├── images/                    Ảnh minh chứng theo từng bài
├── docker-compose.yml
├── .env.example
└── README.md
```

![Docker Desktop và terminal Ubuntu trong VS Code](images/bai1/Screenshot%202026-12-03%20211939.png)

*Hình 1.1. Docker Desktop và terminal Ubuntu trong VS Code ở giai đoạn thiết lập môi trường. Terminal hiển thị trạng thái các dịch vụ cục bộ của project.*

**Bước 4. Lưu mã nguồn lên GitHub.** Mã nguồn và các tệp cấu hình mẫu được lưu trên nhánh `main` trong repository công khai của bài tập. Thông tin kết nối thật nằm trong `.env` ở máy triển khai. Tên project Docker Compose là `btl_web_hoangtruongphuc`.

<a id="muc-1-4"></a>

### 1.4. Triển khai các dịch vụ Docker

Bốn dịch vụ Nginx, Node-RED, MariaDB và phpMyAdmin được khởi động cục bộ trước. Sau khi cấu hình Tunnel, profile `tunnel` được bật để khởi động thêm Cloudflared. Cách này cho phép kiểm tra website và cơ sở dữ liệu trước khi công khai hệ thống. Toàn bộ dịch vụ được khai báo trong [docker-compose.yml](docker-compose.yml).

#### 1.4.1. Nginx và Node-RED

Các thư mục mã nguồn được gắn vào Nginx ở chế độ chỉ đọc để container có thể phục vụ từng website từ thư mục tương ứng. Nginx dùng mạng `web` để nhận yêu cầu từ Cloudflared và mạng `api` để chuyển tiếp đến Node-RED. Node-RED tham gia thêm mạng `database` để làm việc với MariaDB.

```yaml
name: btl_web_hoangtruongphuc

services:
  nginx:
    image: nginx:1.30-alpine
    restart: unless-stopped
    ports:
      - "127.0.0.1:8080:80"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./nginx/conf.d:/etc/nginx/conf.d:ro
      - ./website1:/var/www/website1:ro
      - ./website2:/var/www/website2:ro
    networks:
      - web
      - api

  nodered:
    image: nodered/node-red:4.1
    restart: unless-stopped
    environment:
      MARIADB_HOST: mariadb
      MARIADB_DATABASE: "${MARIADB_DATABASE:-btl_web}"
      MARIADB_USER: "${MARIADB_USER:-btl_user}"
      MARIADB_PASSWORD: >-
        ${MARIADB_PASSWORD:?Set MARIADB_PASSWORD in .env}
    ports:
      - "127.0.0.1:1880:1880"
    volumes:
      - nodered_data:/data
    networks:
      - api
      - database
```

#### 1.4.2. MariaDB và phpMyAdmin

MariaDB dùng volume `mariadb_data` để giữ dữ liệu khi tạo lại container. Tệp trong thư mục `database/init` giúp tạo bảng và dữ liệu mẫu ở lần khởi tạo đầu tiên. phpMyAdmin kết nối bằng tên dịch vụ `mariadb` trong mạng Docker. Docker Compose chờ cơ sở dữ liệu sẵn sàng rồi mới khởi động phpMyAdmin.

```yaml
  mariadb:
    image: mariadb:11.4
    restart: unless-stopped
    environment:
      MARIADB_DATABASE: "${MARIADB_DATABASE:-btl_web}"
      MARIADB_USER: "${MARIADB_USER:-btl_user}"
      MARIADB_PASSWORD: >-
        ${MARIADB_PASSWORD:?Set MARIADB_PASSWORD in .env}
      MARIADB_ROOT_PASSWORD: >-
        ${MARIADB_ROOT_PASSWORD:?Set MARIADB_ROOT_PASSWORD in .env}
      MARIADB_ROOT_HOST: localhost
    volumes:
      - mariadb_data:/var/lib/mysql
      - ./database/init:/docker-entrypoint-initdb.d:ro
    healthcheck:
      test: ["CMD", "healthcheck.sh", "--connect", "--innodb_initialized"]
      interval: 5s
      timeout: 3s
      retries: 12
      start_period: 30s
    networks:
      - database

  phpmyadmin:
    image: phpmyadmin:5.2-apache
    restart: unless-stopped
    depends_on:
      mariadb:
        condition: service_healthy
    environment:
      PMA_HOST: mariadb
      PMA_PORT: "3306"
    ports:
      - "127.0.0.1:8081:80"
    networks:
      - database
```

#### 1.4.3. Cloudflared, mạng và volume

Cloudflared nhận yêu cầu từ Cloudflare và chuyển đến Nginx qua mạng `web`. Volume `nodered_data` giúp giữ các flow của Node-RED qua các lần tạo lại container.

```yaml
  cloudflared:
    image: cloudflare/cloudflared:2026.10.7
    profiles: [tunnel]
    restart: unless-stopped
    depends_on:
      - nginx
    command: ["tunnel", "--no-autoupdate", "run"]
    environment:
      TUNNEL_TOKEN: "${CLOUDFLARED_TUNNEL_TOKEN:-}"
    networks:
      # Cả hai tên miền phụ sẽ dùng http://nginx:80 qua mạng web.
      - web

networks:
  web:
  api:
  database:

volumes:
  nodered_data:
  mariadb_data:
```

Các đoạn cấu hình trên đọc mật khẩu MariaDB và token Tunnel từ biến môi trường. Tệp `.env` trên máy triển khai được tạo từ mẫu `.env.example`. Các cổng quản trị của Node-RED và phpMyAdmin chỉ mở trên địa chỉ cục bộ, còn MariaDB sử dụng mạng nội bộ Docker.

```bash
docker compose --profile tunnel config --quiet
docker compose --profile tunnel ps
docker compose exec -T nginx nginx -t
```

![VS Code hiển thị cấu hình Compose, dịch vụ cục bộ, mạng và volume](images/bai1/Screenshot%202026-12-03%20212132.png)

*Hình 1.2. Cấu hình và tài nguyên Docker ở giai đoạn cục bộ. Bảng trạng thái trong ảnh thể hiện bốn dịch vụ trước khi bật Cloudflared.*

<a id="muc-1-5"></a>

### 1.5. Cấu hình Nginx Virtual Host

#### 1.5.1. Cấu hình chung và server mặc định

Nginx phục vụ hai website trên cùng một cổng và chọn trang theo tên miền. Tệp [nginx.conf](nginx/nginx.conf) nạp các Virtual Host. Khi tên miền trong yêu cầu không khớp cấu hình, Nginx chọn server mặc định và trả HTTP 404.

```nginx
user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log warn;
pid /var/run/nginx.pid;

events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    access_log /var/log/nginx/access.log;
    sendfile on;

    server {
        listen 80 default_server;
        server_name "";
        return 404;
    }

    include /etc/nginx/conf.d/*.conf;
}
```

#### 1.5.2. Virtual Host theo tên miền

Cấu hình của hai website nằm trong [website1.conf](nginx/conf.d/website1.conf) và [website2.conf](nginx/conf.d/website2.conf). Nginx so sánh tên miền với `server_name` rồi lấy nội dung trong thư mục `root` của website tương ứng. Đoạn trích của Personal Finance tập trung vào việc phục vụ tệp. Phần chuyển tiếp API được trình bày ở mục 2.5.

```nginx
server {
    listen 80;
    server_name portfolio.htphuc.id.vn;
    root /var/www/website1;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

```nginx
server {
    listen 80;
    server_name finance.htphuc.id.vn;
    root /var/www/website2;
    index index.html;

    # Hai location API xem ở mục 2.5.
    location / {
        try_files $uri $uri/ =404;
    }
}
```

`try_files` kiểm tra xem đường dẫn được yêu cầu có tệp hoặc thư mục tương ứng hay không. Nếu không tìm thấy, Nginx trả HTTP 404. Để thử định tuyến cục bộ, gửi hai yêu cầu đến cổng 8080 với tên miền tương ứng trong trường `Host`.

```bash
docker compose exec -T nginx nginx -t
curl --noproxy '*' -I -H 'Host: portfolio.htphuc.id.vn' \
  http://127.0.0.1:8080/
curl --noproxy '*' -I -H 'Host: finance.htphuc.id.vn' \
  http://127.0.0.1:8080/
```

![Server block Website 1 trong giai đoạn dùng web1](images/bai1/Screenshot%202026-12-03%20213514.png)

*Hình 1.3. Virtual Host của Website 1 ở giai đoạn dùng `web1.htphuc.id.vn`, trỏ tới thư mục `/var/www/website1`.*

![Server block Website 2 trong giai đoạn dùng web2](images/bai1/Screenshot%202026-12-03%20213519.png)

*Hình 1.4. Virtual Host của Website 2 ở giai đoạn dùng `web2.htphuc.id.vn`, trỏ tới thư mục `/var/www/website2`.*

![Kiểm tra server mặc định và Virtual Host cục bộ](images/bai1/Screenshot%202026-12-03%20213614.png)

*Hình 1.5. Nginx trả 404 khi trình duyệt truy cập bằng địa chỉ IP cục bộ. Terminal bên dưới minh họa cách dùng Host để chọn Virtual Host khi kiểm thử.*

Các Hình 1.3 đến 1.5 ghi lại giai đoạn cấu hình ban đầu. Phép thử được lặp lại với tên miền chính thức trước khi mở trực tiếp từng website qua HTTPS.

<a id="muc-1-6"></a>

### 1.6. Xây dựng hai website độc lập

<a id="muc-1-6-1"></a>

#### 1.6.1. Student Portfolio

Student Portfolio giới thiệu hồ sơ cá nhân, kỹ năng, dự án SmartFileOrganizer và thông tin học phần. Các nhóm nội dung được chia thành những ô riêng để dễ đọc. Phần mở đầu có hiệu ứng gõ chữ và biểu tượng HP. Các biểu tượng công nghệ dùng tệp `website1/assets/tech-icons.svg`.

Trong [index.html](website1/index.html), tiêu đề chính hiển thị tên sinh viên, còn phần chữ chạy dùng `typed-role`. Phần giới thiệu có nội dung tĩnh để trình đọc màn hình đọc một lần.

```html
<h1 id="hero-title">Hoàng Trường Phúc</h1>
<span class="role-display" aria-hidden="true">
    <span id="typed-role">Computer Engineering Student</span>
    <span class="role-caret"></span>
</span>
```

[CSS](website1/css/style.css) bố trí thông tin theo lưới ba cột trên màn hình rộng. Media query giảm số cột khi không gian hiển thị thu hẹp.

```css
.about-grid, .skill-grid { display: grid; gap: 14px; }
.about-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
```

Hàm `updateRole()` trong [main.js](website1/js/main.js) thay đổi số ký tự đang hiển thị để tạo hiệu ứng gõ chữ.

```javascript
const role = roles[roleIndex];
characterCount += erasing ? -1 : 1;
typedRole.textContent = role.slice(0, characterCount);
```

![Student Portfolio trên tên miền công khai](images/bai1/Screenshot%202026-12-03%20234010.png)

*Hình 1.6. Student Portfolio trên `portfolio.htphuc.id.vn` với phần giới thiệu và hồ sơ sinh viên.*

<a id="muc-1-6-2"></a>

#### 1.6.2. Personal Finance

Personal Finance cho phép nhập giao dịch, đặt ngân sách và xem bảng giao dịch, số dư, biểu đồ chi tiêu cùng cảnh báo. Ở bài tập 1, phần phân tích đang chờ kết quả. Sang bài tập 2, website lấy số liệu từ Node-RED.

Trong [HTML](website2/index.html), trường số tiền yêu cầu nhập số nguyên dương. [CSS](website2/css/style.css) chia biểu mẫu thành hai cột trên màn hình rộng và thu gọn khi màn hình hẹp.

```html
<label for="transaction-amount">Số tiền (VNĐ)</label>
<input id="transaction-amount" name="amount" type="number"
       inputmode="numeric" placeholder="0" min="1" step="1" required>
```

```css
.field-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
}
```

[JavaScript](website2/js/main.js) đổi danh sách danh mục khi người dùng chuyển giữa giao dịch thu và chi. Kiểm tra ngay trên biểu mẫu giúp người dùng sửa lỗi nhập liệu sớm. Node-RED kiểm tra lại dữ liệu khi nhận yêu cầu.

```javascript
function setCategories(selected = "") {
    categoryField.replaceChildren(new Option("Chọn danh mục", ""));
    for (const category of categories[typeField.value]) {
        categoryField.add(new Option(category, category));
    }
    categoryField.value = selected;
}
```

![Personal Finance trên tên miền công khai ở giai đoạn bài tập 1](images/bai1/Screenshot%202026-12-03%20234024.png)

*Hình 1.7. Personal Finance trên `finance.htphuc.id.vn` ở giai đoạn bài tập 1. Các thẻ số liệu và biểu đồ đang chờ tích hợp API.*

Cả hai website hiển thị Hoàng Trường Phúc, K235480106055, K59KMT và học phần Lập trình Web. Mỗi website dùng `index.html`, `css/style.css` và `js/main.js` trong thư mục riêng.

<a id="muc-1-7"></a>

### 1.7. Triển khai website ra Internet

#### 1.7.1. Tên miền, Tunnel và connector

Hệ thống dùng miền `htphuc.id.vn` trên Cloudflare với hai tên miền phụ `portfolio.htphuc.id.vn` và `finance.htphuc.id.vn`. Hai tên này phải trùng với `server_name` tương ứng để Nginx mở đúng website.

Tunnel `btl-web-hoangtruongphuc` được tạo trên Cloudflare Dashboard. Token của Tunnel được lưu trong biến `CLOUDFLARED_TUNNEL_TOKEN` ở tệp `.env`. Khi bật profile `tunnel`, Docker Compose khởi động Cloudflared để thiết lập kết nối với Cloudflare. Các route được quản lý trên Dashboard.

```bash
docker compose --profile tunnel up -d
docker compose --profile tunnel ps
```

#### 1.7.2. Published Application Routes, DNS và HTTPS

Trong tab **Routes**, mỗi tên miền có một Published Application Route riêng. Cả hai đều trỏ đến `http://nginx:80` vì Nginx là dịch vụ nhận yêu cầu và chọn Virtual Host theo tên miền.

*Bảng 1.1. Hostname công khai và dịch vụ đích.*

| Hostname công khai | Service URL trong Docker |
| --- | --- |
| `portfolio.htphuc.id.vn` | `http://nginx:80` |
| `finance.htphuc.id.vn` | `http://nginx:80` |

Cloudflare tạo bản ghi DNS cho tên miền khi thiết lập route trên Dashboard. Sau khi kiểm tra phân giải DNS, cả hai tên miền được mở bằng HTTPS để thử truy cập. Trình duyệt kết nối HTTPS với Cloudflare, còn Cloudflared gọi Nginx qua HTTP trong mạng Docker. [Tài liệu Published Applications](https://developers.cloudflare.com/tunnel/concepts/routing/)

```bash
getent ahosts portfolio.htphuc.id.vn
getent ahosts finance.htphuc.id.vn
curl -I https://portfolio.htphuc.id.vn/
curl -I https://finance.htphuc.id.vn/
```

![Hai Published Application Routes của bài tập trên Cloudflare](images/bai1/Screenshot%202026-12-03%20234029.png)

*Hình 1.8. Tab Routes của Tunnel `btl-web-hoangtruongphuc`. Hai hostname chính thức đều chuyển tiếp đến `http://nginx:80`.*

<a id="muc-1-8"></a>

### 1.8. Kiểm thử MariaDB và phpMyAdmin

#### 1.8.1. Kiểm thử độc lập và dữ liệu mẫu

Cơ sở dữ liệu `btl_web` được tạo để lưu giao dịch cho Personal Finance. Tệp [init.sql](database/init/init.sql) tạo bảng `transactions` và thêm sáu giao dịch giả lập nếu bảng đang trống. Có thể kiểm tra dữ liệu qua phpMyAdmin tại `http://127.0.0.1:8081` bằng tài khoản `btl_user`.

*Bảng 1.2. Các cột nghiệp vụ trong bảng transactions.*

| Cột chính của `transactions` | Kiểu và ràng buộc |
| --- | --- |
| `id` | `INT UNSIGNED`, khóa chính, tự tăng |
| `name` | `VARCHAR(100)`, bắt buộc, có ký tự khác khoảng trắng |
| `type` | `VARCHAR(7)`, nhận `income` hoặc `expense` |
| `category` | `VARCHAR(50)`, bắt buộc và có nội dung |
| `amount` | `DECIMAL(18,2)`, số nguyên dương trong giới hạn số nguyên an toàn của JavaScript |
| `transaction_date` | `DATE`, bắt buộc, có ràng buộc năm, tháng và ngày khác 0 |

Ở bài tập 1, các thao tác đọc, thêm, sửa và xóa giao dịch giả lập được kiểm thử trực tiếp trong MariaDB. Tab **Cấu trúc** của phpMyAdmin hiển thị các cột của bảng. Có thể xem cùng thông tin bằng truy vấn `SHOW COLUMNS FROM btl_web.transactions;`.

#### 1.8.2. Lược đồ tích hợp và truy vấn đối chiếu

Khi kết nối website với MariaDB, hai cột `owner_key` và `client_id` được bổ sung để phân biệt giao dịch của từng trình duyệt. Bảng `finance_workspaces` lưu ngân sách và phiên bản dữ liệu. Truy vấn dưới đây lọc `owner_key IS NULL` để xem riêng các giao dịch mẫu đã tạo ở bài tập 1.

```sql
SELECT type, category, COUNT(*) AS so_giao_dich, SUM(amount) AS tong_tien
FROM btl_web.transactions
WHERE owner_key IS NULL
GROUP BY type, category
ORDER BY type, category;
```

Truy vấn gom giao dịch theo loại thu hoặc chi và theo danh mục. Hai khoản thu mẫu có tổng 5.750.000 ₫. Bốn khoản chi có tổng 800.000 ₫, gồm 250.000 ₫ cho Ăn uống, 200.000 ₫ cho Di chuyển và 350.000 ₫ cho Học tập.

![phpMyAdmin hiển thị sáu giao dịch giả lập](images/bai1/Screenshot%202026-12-04%20011608.png)

*Hình 1.9. Sáu giao dịch mẫu trong `btl_web.transactions` ở giai đoạn kiểm thử cơ sở dữ liệu độc lập.*

<a id="muc-1-9"></a>

### 1.9. Kiểm thử và đánh giá bài tập 1

#### 1.9.1. Kiểm tra năm dịch vụ Docker

Sau khi bật profile `tunnel`, trạng thái của năm dịch vụ được kiểm tra bằng lệnh `docker compose --profile tunnel ps`. Kết quả cho thấy Nginx, Node-RED, MariaDB, phpMyAdmin và Cloudflared đều đang chạy. MariaDB và Node-RED báo `healthy`. Hình 1.2 ghi lại giai đoạn trước đó, khi mới chạy bốn dịch vụ cục bộ. Kết quả lệnh sau khi bật Tunnel xác nhận dịch vụ thứ năm đã tham gia hệ thống.

#### 1.9.2. Kiểm tra định tuyến Nginx

Lệnh `nginx -t` trong container xác nhận cấu hình hợp lệ. Phép thử định tuyến gửi hai yêu cầu tới cổng 8080 trên máy, lần lượt dùng tên miền Portfolio và Finance trong trường `Host`. Cả hai yêu cầu trả HTTP 200 và nội dung đúng trang. Hình 1.5 cho thấy trường hợp truy cập theo địa chỉ IP cục bộ nhận 404 từ server mặc định. Phép thử này giúp giải thích vì sao cùng một cổng có thể phục vụ hai website.

#### 1.9.3. Kiểm tra Cloudflare Tunnel

Khi đối chiếu trên Dashboard, Tunnel của bài tập có hai Published Application Routes. Hai hostname đều trỏ đến `http://nginx:80` như ở Hình 1.8. Cloudflared đăng ký kết nối với Cloudflare, sau đó hai website có thể truy cập từ Internet. Cấu hình này cho phép dùng chung một Tunnel và để Nginx chọn trang theo hostname.

#### 1.9.4. Truy cập hai website bằng tên miền

[Portfolio](https://portfolio.htphuc.id.vn/) và [Personal Finance](https://finance.htphuc.id.vn/) được mở trong Chrome bằng HTTPS. Hai tên miền phân giải được và cả hai trang trả HTTP 200. Hình 1.6 cho thấy trang giới thiệu sinh viên, còn Hình 1.7 cho thấy giao diện quản lý chi tiêu. Sau khi mở trang, các tài nguyên HTML, CSS, JavaScript và icon SVG của Portfolio đều tải thành công.

#### 1.9.5. Kiểm tra kết nối MariaDB và phpMyAdmin

Sau khi đăng nhập phpMyAdmin bằng tài khoản ứng dụng, bảng `transactions` được mở trong cơ sở dữ liệu `btl_web`. Hình 1.9 cho thấy phpMyAdmin đọc được sáu dòng mẫu từ MariaDB. Kết quả này xác nhận giao diện quản trị có thể làm việc với cơ sở dữ liệu qua mạng Docker.

#### 1.9.6. Kiểm tra dữ liệu và truy vấn SQL

Truy vấn ở mục 1.8.2 cộng số tiền của sáu giao dịch trong Hình 1.9. Kết quả là tổng thu 5.750.000 ₫ và tổng chi 800.000 ₫, đúng với các dòng mẫu. Các thao tác thử thêm, sửa và xóa giao dịch được thực hiện riêng trên dữ liệu giả lập. Khi khởi động lại riêng MariaDB với volume hiện có, dữ liệu mẫu vẫn được giữ lại. Phép thử giúp thấy rõ vai trò của volume đối với việc lưu dữ liệu.

<a id="muc-1-10"></a>

### 1.10. Tổng kết và bài học kinh nghiệm

Khi mới thiết lập, terminal Ubuntu chưa kết nối được Docker Desktop vì chưa bật tích hợp WSL cho Ubuntu. Sau khi bật tích hợp, kết nối được kiểm tra lại bằng `docker version`. Khi đưa mã nguồn lên GitHub, lỗi xác thực được xử lý bằng cách cấu hình lại GitHub CLI, kiểm tra repository đích rồi đẩy lại nhánh `main`.

Khi mở hai tên miền ban đầu, Cloudflare trả Error 1033. Kết quả kiểm tra cho thấy hai route `web1` và `web2` nằm trên Tunnel `web-basic-assignment` của bài thực hành trước, trong khi Cloudflared đang kết nối với Tunnel `btl-web-hoangtruongphuc`. Lỗi được xử lý bằng cách tạo route cho hai tên miền chính thức trên Tunnel mới, cùng trỏ tới `http://nginx:80`. Tunnel ID dùng để nhận diện Tunnel, còn token cho phép Cloudflared kết nối với đúng Tunnel. Service URL phải dùng địa chỉ mà Cloudflared có thể truy cập trong mạng Docker. [Tài liệu lỗi 1033](https://developers.cloudflare.com/tunnel/troubleshooting/)

Sau khi đổi tên miền, Nginx từng trả 404 vì `server_name` vẫn dùng tên cũ. Hai `server_name` được cập nhật, còn thư mục nội dung được giữ nguyên. Cấu hình được kiểm tra lại bằng `nginx -t` và yêu cầu có trường `Host` phù hợp. Khi phpMyAdmin báo `Access denied 1045`, mật khẩu ứng dụng được đồng bộ lại trong MariaDB và `.env` rồi kiểm tra đăng nhập với volume hiện có. Volume giữ thông tin cũ của tài khoản nên việc chỉ sửa `.env` chưa đủ để cập nhật mật khẩu trong cơ sở dữ liệu.

Bài tập 1 minh họa cách Docker Compose khởi động nhiều dịch vụ, cách container gọi nhau theo tên trên mạng nội bộ và cách volume giữ dữ liệu. Thử từng lớp giúp phân biệt lỗi định tuyến của Nginx, lỗi kết nối Tunnel và lỗi đăng nhập MariaDB.

---

<a id="chuong-2"></a>

## CHƯƠNG 2. XÂY DỰNG VÀ TÍCH HỢP DỊCH VỤ API

<a id="muc-2-1"></a>

### 2.1. Giới thiệu bài toán

Bài tập 2 mở rộng Personal Finance với chức năng lưu giao dịch, tính tổng thu chi và cảnh báo ngân sách. Website gửi dữ liệu sang Node-RED để xử lý rồi nhận kết quả dưới dạng JSON. MariaDB lưu giao dịch và ngân sách để người dùng có thể mở lại trang và tiếp tục sử dụng.

<a id="muc-2-2"></a>

### 2.2. Phân tích và thiết kế thuật toán

#### 2.2.1. Dữ liệu vào và dữ liệu ra

Thuật toán dùng ba thông tin của mỗi giao dịch gồm loại thu hoặc chi (`type`), danh mục (`category`) và số tiền theo đơn vị đồng Việt Nam (`amount`). Các giao dịch được gửi trong mảng `transactions`. Hạn mức `budget` có thể là số nguyên dương. Giá trị 0, `null` hoặc trường bị bỏ qua đều được hiểu là chưa đặt ngân sách. Tên và ngày giao dịch được lưu để hiển thị trên bảng.

Kết quả phân tích gồm số giao dịch, tổng thu, tổng chi và số dư trong `summary`. API còn trả số tiền và tỷ lệ của từng danh mục chi, danh mục chi nhiều nhất, phần ngân sách đã dùng và thông báo tương ứng.

#### 2.2.2. Công thức và quy tắc đánh giá

Gọi `I` là tổng tiền của các giao dịch thu và `E` là tổng tiền của các giao dịch chi. Số dư được tính bằng `I − E`. Với mỗi danh mục `c`, cộng các khoản chi cùng danh mục để có `C[c]`. Khi có chi tiêu, tỷ lệ của danh mục là `100 × C[c] / E` phần trăm. Danh mục chi nhiều nhất là danh mục có `C[c]` lớn nhất. Nếu hai danh mục bằng nhau, kết quả chọn danh mục đứng trước trong cấu hình.

Với ngân sách `B` đã đặt, tỷ lệ sử dụng là `100 × E / B` phần trăm và số tiền còn lại là `B − E`. Số tiền còn lại âm khi vượt ngân sách. Tỷ lệ được làm tròn đến hai chữ số thập phân để hiển thị. Trạng thái dùng số tiền ban đầu để so sánh, tránh thay đổi ngưỡng vì làm tròn.

*Bảng 2.1. Quy tắc đánh giá ngân sách.*

| Điều kiện | Trạng thái JSON | Ý nghĩa |
| --- | --- | --- |
| Ngân sách thiếu, `null` hoặc 0 | `not_configured` | Chưa thiết lập ngân sách |
| `E < 0,8 × B` | `within_budget` | Chi tiêu trong ngân sách |
| `0,8 × B ≤ E < B` | `near_limit` | Chi tiêu gần chạm ngân sách |
| `E = B` | `at_limit` | Đã dùng hết ngân sách |
| `E > B` | `over_budget` | Đã vượt ngân sách |

#### 2.2.3. Quy trình và mã giả

Thuật toán kiểm tra cấu trúc JSON trước, sau đó duyệt từng giao dịch để tính tổng thu, tổng chi và số tiền theo danh mục. Nếu gặp dữ liệu sai, API trả lỗi kèm vị trí cần sửa. Khi toàn bộ giao dịch hợp lệ, thuật toán mới tổng hợp kết quả và đánh giá ngân sách.

```text
Kiểm tra body, mảng transactions và ngân sách.
Chuyển ngân sách thiếu, null hoặc 0 thành hạn mức null.
Đặt tổng thu, tổng chi bằng 0 và bảng tổng chi theo danh mục rỗng.

Với từng giao dịch:
    Kiểm tra đối tượng, loại, danh mục tương ứng và số tiền.
    Kiểm tra tổng thu hoặc tổng chi sau khi cộng còn an toàn.
    Nếu là khoản thu, cộng vào tổng thu.
    Nếu là khoản chi, cộng vào tổng chi và tổng của danh mục.

Duyệt danh mục chi theo thứ tự cấu hình:
    Bỏ qua danh mục không có giao dịch chi.
    Tính tỷ lệ của danh mục và lưu vào kết quả.
    Cập nhật danh mục chi nhiều nhất khi tổng tiền lớn hơn mức đã lưu.

Tính số dư. Xác định trạng thái, tỷ lệ dùng và số tiền còn theo ngân sách.
Trả JSON kết quả.
```

Danh sách rỗng cho kết quả tổng thu, tổng chi và số dư bằng 0. Khi chỉ có thu, danh sách cơ cấu chi rỗng và danh mục chi nhiều nhất là `null`. Khi chỉ có chi, tổng thu bằng 0 và số dư âm. Hàm cũng kiểm tra giới hạn số nguyên của JavaScript để phép tính trên các số tiền lớn vẫn chính xác.

Thuật toán duyệt `n` giao dịch một lần, sau đó duyệt `k` danh mục chi trong cấu hình. Vì vậy, thời gian xử lý là `O(n + k)`. Phần bộ nhớ bổ sung là `O(k)` để giữ tổng và kết quả theo danh mục, chưa tính danh sách giao dịch ban đầu. Với danh mục cố định, thời gian xử lý tăng theo số giao dịch.

<a id="muc-2-3"></a>

### 2.3. Thiết kế RESTful API

#### 2.3.1. Endpoint và giao ước dữ liệu

*Bảng 2.2. Phương thức và đường dẫn API.*

| Phương thức | Đường dẫn | Ý nghĩa |
| --- | --- | --- |
| GET | `/api/finance/analyze` | Tính dữ liệu mẫu có sẵn trong flow, trả `demo: true` để mở JSON trực tiếp trên trình duyệt |
| POST | `/api/finance/analyze` | Phân tích dữ liệu JSON trong request. Website dùng phương thức này |
| GET | `/api/finance/state` | Đọc ngân sách, giao dịch và phiên bản lưu trữ ứng với khóa trình duyệt |
| PUT | `/api/finance/state` | Lưu ngân sách và danh sách giao dịch theo phiên bản hiện tại |

Ví dụ, khi gửi một khoản chi ăn uống 125.000 ₫ với ngân sách 100.000 ₫, trình duyệt dùng POST và khai báo `Content-Type: application/json` để Node-RED đọc đúng nội dung yêu cầu.

```json
{
  "budget": 100000,
  "transactions": [
    { "type": "expense", "category": "Ăn uống", "amount": 125000 }
  ]
}
```

API trả tổng chi 125.000 ₫ và cho biết khoản chi vượt hạn mức 25.000 ₫. JSON dưới đây minh họa dữ liệu để website hiển thị kết quả.

```json
{
  "ok": true,
  "summary": {
    "transactionCount": 1,
    "totalIncome": 0,
    "totalExpense": 125000,
    "balance": -125000
  },
  "expenseByCategory": [
    { "category": "Ăn uống", "amount": 125000, "percentage": 100 }
  ],
  "topExpenseCategory": {
    "category": "Ăn uống", "amount": 125000, "percentage": 100
  },
  "budget": {
    "limit": 100000,
    "usedPercentage": 125,
    "remaining": -25000,
    "status": "over_budget",
    "message": "Đã vượt ngân sách."
  }
}
```

Để lấy giao dịch đã lưu, website gửi GET đến `/api/finance/state`. API trả ngân sách, giao dịch và mã phiên bản `revision`. Khi lưu, website gửi PUT kèm mã phiên bản hiện tại. Mỗi giao dịch có mã, tên, loại, danh mục, số tiền và ngày. Website gửi khóa riêng của trình duyệt trong header `Authorization` để Node-RED xác định vùng dữ liệu cần đọc hoặc ghi.

Khi xử lý thành công, API trả HTTP 200. Với dữ liệu phân tích sai, HTTP 422 đi kèm thông báo và vị trí lỗi. Phương thức ngoài danh sách cho phép nhận HTTP 405 và POST có kiểu nội dung sai nhận HTTP 415. Với API lưu trữ, các trường hợp dữ liệu sai, thiếu khóa, phiên bản đã thay đổi hoặc lỗi MariaDB tương ứng với HTTP 400, 401, 409 và 503.

![JSON mẫu trên đường dẫn phân tích công khai](images/bai2/Screenshot%202026-12-04%20003351.png)

*Hình 2.1. Mở trực tiếp endpoint phân tích gọi GET và nhận JSON mẫu. Yêu cầu POST từ giao diện dùng dữ liệu giao dịch của người dùng.*

<a id="muc-2-4"></a>

### 2.4. Xây dựng Backend API bằng Node-RED

<a id="muc-2-4-1"></a>

#### 2.4.1. Flow phân tích thu chi

Node-RED chạy hai flow cho phân tích và lưu trữ. Flow phân tích có hai node HTTP In cho GET và POST, cùng chuyển dữ liệu đến Function để xử lý. Sau đó, node HTTP Response gửi kết quả về trình duyệt. Mã các flow được lưu trong [nodered/flows.json](nodered/flows.json).

Node Function kiểm tra danh sách giao dịch và số tiền trước khi tính. Chẳng hạn, nếu số tiền bằng 0, âm hoặc không phải số nguyên hợp lệ, API trả lỗi ở trường `amount`.

```javascript
if (!Number.isSafeInteger(amount) || amount <= 0) {
    return invalid("INVALID_AMOUNT", `${path}.amount`,
        "Số tiền phải là số nguyên dương hợp lệ.");
}
```

Khi giao dịch hợp lệ, Function cộng tiền vào tổng thu hoặc tổng chi. Với khoản chi, Function cập nhật thêm tổng của danh mục tương ứng. Node-RED kiểm tra giới hạn tổng trước khi cộng để số tiền vẫn nằm trong phạm vi tính toán chính xác của JavaScript.

```javascript
if (type === "income") {
    totalIncome += amount;
} else {
    totalExpense += amount;
    expenses.set(category, (expenses.get(category) ?? 0) + amount);
}
```

Sau khi duyệt hết giao dịch, Function tính tỷ lệ của từng danh mục chi và xác định trạng thái ngân sách theo mục 2.2. Hàm `respond()` đặt mã HTTP, kiểu nội dung và dữ liệu JSON cho node HTTP Response.

```javascript
function respond(status, payload) {
    msg.statusCode = status;
    msg.headers = {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
    };
    msg.payload = payload;
    return msg;
}
```

![Node-RED hiển thị hai HTTP In dẫn đến Function và HTTP Response](images/bai2/Screenshot%202026-12-04%20003703.png)

*Hình 2.2. Flow phân tích trong Node-RED. Hai phương thức dùng cùng Function xử lý, ảnh đang mở cấu hình HTTP In cho GET.*

![Cửa sổ Function Node ở giai đoạn phát triển thuật toán](images/bai2/Screenshot%202026-12-03%20235916.png)

*Hình 2.3. Function Node ở giai đoạn xây dựng POST. Ảnh thể hiện nhóm danh mục, hàm tạo phản hồi và phép tính tỷ lệ. Mã hiện hành có thêm nhánh GET mẫu.*

![Cấu hình phương thức POST và đường dẫn của HTTP In](images/bai2/Screenshot%202026-12-04%20000048.png)

*Hình 2.4. HTTP In khai báo phương thức POST và đường dẫn `/api/finance/analyze` để nhận JSON từ website.*

![Cấu hình HTTP Response của flow phân tích](images/bai2/Screenshot%202026-12-04%20000104.png)

*Hình 2.5. HTTP Response nằm sau Function phân tích. Các ô mã trạng thái và header trong node để trống vì Function gán giá trị qua `msg.statusCode` và `msg.headers`.*

<a id="muc-2-4-2"></a>

#### 2.4.2. Flow lưu trữ MariaDB

Flow lưu trữ hoạt động riêng để có thể thử phân tích trên dữ liệu mẫu mà không thay đổi giao dịch đã lưu trong MariaDB. Thư viện `mysql2` cho phép Node-RED truy vấn MariaDB qua mạng `database`. Bảng `transactions` giữ giao dịch, còn `finance_workspaces` giữ ngân sách và phiên bản dữ liệu. Khóa của trình duyệt được lưu dưới dạng băm SHA-256 để xác định vùng dữ liệu mà không cần lưu khóa gốc.

Khi mở trang, trình duyệt gọi GET để lấy dữ liệu đã lưu. Với trình duyệt chưa có dữ liệu, API trả danh sách rỗng và ngân sách chưa đặt. Khi người dùng lưu thay đổi, trình duyệt gửi PUT. Function thực hiện các thay đổi trong một giao dịch SQL để dữ liệu được lưu trọn vẹn. Mã phiên bản giúp phát hiện trường hợp một tab đang giữ dữ liệu cũ và tránh ghi đè lên thay đổi đã lưu từ tab khác.

<a id="muc-2-5"></a>

### 2.5. Cấu hình Nginx Reverse Proxy

Nginx làm reverse proxy, nhận yêu cầu API từ trình duyệt rồi chuyển đến Node-RED. Trong [website2.conf](nginx/conf.d/website2.conf), `location =` xác định đúng đường dẫn API để Nginx xử lý riêng các yêu cầu này.

```nginx
location = /api/finance/analyze {
    if ($request_method !~ "^(GET|POST)$") {
        add_header Allow "GET, POST" always;
        return 405;
    }
    proxy_pass http://nodered:1880/api/finance/analyze;
}
```

Đường dẫn `/api/finance/state` dùng cách chuyển tiếp tương tự và cho phép GET, PUT. Sau khi kiểm tra cấu hình bằng `nginx -t`, các yêu cầu GET và POST được gửi thử đến địa chỉ API công khai.

```bash
docker compose exec -T nginx nginx -t
curl -i https://finance.htphuc.id.vn/api/finance/analyze
curl -i https://finance.htphuc.id.vn/api/finance/analyze \
  -H 'Content-Type: application/json' \
  --data '{
    "budget": 100000,
    "transactions": [
      {"type":"expense","category":"Ăn uống","amount":125000}
    ]
  }'
```

Website gọi API bằng đường dẫn tương đối từ `https://finance.htphuc.id.vn`, nên trình duyệt dùng cùng tên miền và giao thức HTTPS cho cả trang và API. Nginx mới chuyển tiếp đến địa chỉ nội bộ `nodered:1880`. Trong Chrome, website gọi được API mà không gặp lỗi CORS hoặc lỗi tải HTTP từ trang HTTPS.

![Kiểm tra cấu hình Nginx và gửi POST thử từ terminal](images/bai2/Screenshot%202026-12-04%20000751.png)

*Hình 2.6. Terminal ghi nhận kết quả `nginx -t` và phản hồi JSON của phép thử POST cục bộ. Khung soạn thảo ở trên hiển thị flow đã xuất từ Node-RED.*

![Chrome DevTools hiển thị POST tới endpoint công khai](images/bai2/Screenshot%202026-12-04%20004145.png)

*Hình 2.7. Tab Network hiển thị POST tới `finance.htphuc.id.vn` và HTTP 200. Tab Headers hiển thị phương thức và mã trạng thái của yêu cầu.*

<a id="muc-2-6"></a>

### 2.6. Tích hợp API vào Personal Finance

#### 2.6.1. Nhập, đọc và lưu giao dịch

Biểu mẫu có các trường nhập tên, loại, danh mục, số tiền và ngày giao dịch. Khi người dùng thêm, sửa, xóa hoặc lưu ngân sách, website gửi PUT và chỉ xác nhận sau khi server lưu thành công. Khi tải lại trang, website gọi GET rồi dùng dữ liệu nhận được để dựng lại bảng giao dịch.

Trình duyệt giữ khóa truy cập trong `localStorage` để mở lại đúng dữ liệu. Khi chuyển từ phiên bản cũ, website có thể nhập các giao dịch đã lưu cục bộ sang vùng dữ liệu mới. Sản phẩm hiện nhận diện dữ liệu theo hồ sơ trình duyệt, vì vậy đổi trình duyệt hoặc xóa dữ liệu trang sẽ ảnh hưởng đến khả năng mở lại các giao dịch đã lưu. Sáu giao dịch mẫu ở Chương 1 được dùng riêng để thực hành SQL.

![Danh sách giao dịch của Personal Finance trên tên miền thật sau khi tích hợp lưu trữ](images/bai2/Screenshot%202026-12-04%20014637.png)

*Hình 2.8. Giao diện Personal Finance ở giai đoạn đã tích hợp lưu trữ, hiển thị ngân sách, danh sách giao dịch, nút Sửa, Xóa và thông tin sinh viên. Phép thử lưu và tải lại dữ liệu được trình bày ở mục 2.7.5.*

#### 2.6.2. Gọi phân tích và trình bày kết quả

Khi người dùng bấm **Phân tích chi tiêu**, website dùng GET để đọc trạng thái mới nhất rồi gửi số tiền, loại và danh mục của các giao dịch cùng ngân sách đến API phân tích. Đoạn trích [website2/js/main.js](website2/js/main.js) minh họa cách dùng Fetch API để gửi JSON.

```javascript
const response = await fetch("/api/finance/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
        budget,
        transactions: transactions.map(({ type, category, amount }) =>
            ({ type, category, amount })),
    }),
    signal: controller.signal,
});
```

Khi API báo thành công, JavaScript lấy kết quả để cập nhật các thẻ số liệu, vẽ biểu đồ và hiển thị cảnh báo ngân sách. Node-RED thực hiện phép tính, còn trình duyệt định dạng số tiền và trình bày kết quả. Người dùng có thể mở **Xem kết quả JSON** để xem phản hồi trên trang. Nếu giao dịch hoặc ngân sách thay đổi, giao diện xóa kết quả cũ để người dùng thực hiện phân tích lại.

![Dashboard hiển thị số liệu, biểu đồ và ngân sách sau khi phân tích](images/bai2/Screenshot%202026-12-04%20002544.png)

*Hình 2.9. Personal Finance nhận kết quả API và hiển thị tổng thu 1.000.000 ₫, tổng chi 390.000 ₫, số dư 610.000 ₫ và cơ cấu chi. Ảnh được chụp ở giai đoạn tích hợp phân tích trước khi chuyển lưu trữ sang MariaDB.*

<a id="muc-2-7"></a>

### 2.7. Kiểm thử và đánh giá bài tập 2

<a id="muc-2-7-1"></a>

#### 2.7.1. Kiểm thử API trả về dữ liệu JSON

Phép thử mở trực tiếp [đường dẫn phân tích](https://finance.htphuc.id.vn/api/finance/analyze) trong Chrome để kiểm tra truy cập từ Internet. Khi mở URL, trình duyệt gửi GET. Với dữ liệu mẫu, kết quả mong đợi là JSON có tổng thu 2.000.000 ₫, tổng chi 800.000 ₫ và số dư 1.200.000 ₫. Phản hồi nhận được có mã HTTP 200 và các số tiền đúng như dự kiến. Hình 2.1 cho thấy JSON được hiển thị ngay trong trình duyệt. Phép thử này làm rõ cách GET trả kết quả mẫu để kiểm tra API mà không cần nhập giao dịch trên website.

<a id="muc-2-7-2"></a>

#### 2.7.2. Kiểm thử chức năng phân tích chi tiêu

Trên Personal Finance, phép thử nhập giao dịch giả lập rồi bấm **Phân tích chi tiêu** để kiểm tra cả phép tính lẫn cách hiển thị. Với tổng thu 1.000.000 ₫ và tổng chi 390.000 ₫, số dư dự kiến là 610.000 ₫. Giao diện hiển thị đúng ba số tiền và biểu đồ phân loại khoản chi như Hình 2.9. Một phép thử khác gửi hai khoản Ăn uống 20 ₫ và 30 ₫, cùng một khoản Học tập 100 ₫. Kết quả theo hai danh mục lần lượt là 33,33% và 66,67%, đúng với tổng chi 150 ₫. Trường hợp này giúp kiểm tra API cộng đúng các khoản thuộc cùng danh mục.

<a id="muc-2-7-3"></a>

#### 2.7.3. Kiểm thử chức năng cảnh báo ngân sách

Phép thử gửi các khoản chi giả lập với ngân sách đã đặt để kiểm tra ranh giới cảnh báo. Khi chi 80 ₫ với ngân sách 100 ₫, kết quả dự kiến là **Gần chạm ngân sách**. Khi chi đúng 100 ₫, kết quả dự kiến là **Đã dùng hết ngân sách**. API trả lần lượt `near_limit` và `at_limit` đúng với hai trường hợp. Với ngân sách 100.000 ₫ và khoản chi 125.000 ₫, yêu cầu POST qua HTTPS trả `over_budget`, tỷ lệ sử dụng 125% và số tiền còn lại là −25.000 ₫. Hình 2.9 minh họa vị trí hiển thị cảnh báo trên giao diện với bộ dữ liệu ở mục 2.7.2.

<a id="muc-2-7-4"></a>

#### 2.7.4. Kiểm thử xử lý dữ liệu không hợp lệ

Để kiểm tra Node-RED có chặn dữ liệu sai, phép thử gửi POST trực tiếp tới API với một giao dịch có số tiền bằng 0. Lệnh thử gửi yêu cầu qua Nginx cục bộ với tên miền của Personal Finance.

```bash
curl --noproxy '*' -i http://127.0.0.1:8080/api/finance/analyze \
  -H 'Host: finance.htphuc.id.vn' \
  -H 'Content-Type: application/json' \
  --data '{
    "transactions": [
      {"type":"expense","category":"Ăn uống","amount":0}
    ]
  }'
```

Kết quả mong đợi là API từ chối yêu cầu và chỉ rõ trường nhập sai. Phản hồi thực tế là HTTP 422 với mã `INVALID_AMOUNT` và vị trí `transactions[0].amount`. Hình 2.3 minh họa Function Node được dùng để kiểm tra và tạo phản hồi lỗi. Việc gửi trực tiếp POST giúp kiểm tra lớp xử lý ở server ngay cả khi thao tác không đi qua biểu mẫu.

<a id="muc-2-7-5"></a>

#### 2.7.5. Kiểm thử lưu trữ dữ liệu trong MariaDB

Phép thử thêm một giao dịch chi giả lập 75.000 ₫ trên website rồi tải lại trang. Giao dịch vẫn xuất hiện trong bảng. Sau khi sửa số tiền thành 125.000 ₫ và chạy phân tích, tổng chi hiển thị 125.000 ₫. Khi xóa giao dịch rồi tải lại trang, giao dịch đã xóa không còn xuất hiện và ngân sách đã lưu vẫn hiển thị. Hình 2.8 minh họa bảng giao dịch trên website.

Trong phép đối chiếu riêng bằng SQL, truy vấn đầu tiên trả một giao dịch thử trị giá 25.000 ₫. Sau khi cập nhật, truy vấn trả số tiền 75.000 ₫. Sau khi xóa, truy vấn không còn trả dòng đó. Phép thử giúp xác nhận thay đổi đã được ghi vào MariaDB. Sáu giao dịch mẫu của bài tập 1 vẫn giữ nguyên.

<a id="muc-2-7-6"></a>

#### 2.7.6. Kiểm tra kết nối Frontend và Backend bằng Chrome DevTools

Phép thử mở **DevTools → Network**, sau đó bấm **Phân tích chi tiêu** trên Personal Finance. Website cần gửi POST đến đúng API và nhận phản hồi thành công để cập nhật kết quả. Hình 2.7 ghi lại yêu cầu POST tới `https://finance.htphuc.id.vn/api/finance/analyze` và mã HTTP 200. Đối chiếu với số liệu và biểu đồ ở Hình 2.9 cho thấy giao diện dùng được phản hồi từ API. Khi trình bày sản phẩm, có thể mở thêm **Payload** để xem dữ liệu gửi đi và **Response** để xem JSON trả về.

<a id="muc-2-7-7"></a>

#### 2.7.7. Nhận xét kết quả kiểm thử

Các thao tác trên cho thấy có thể mở API bằng đường dẫn công khai, nhập và phân tích giao dịch trên website, nhận cảnh báo khi gần chạm hoặc vượt ngân sách và xem lại dữ liệu đã lưu. Phép thử với số tiền không hợp lệ còn cho thấy server trả được thông báo đủ cụ thể để xác định dữ liệu cần sửa. Đây là những thao tác có thể trình bày trực tiếp khi kiểm tra sản phẩm.

Bộ thử HTTP bổ sung kiểm tra các trường hợp biên của thuật toán. Kết quả được tóm tắt trong Bảng 2.3.

*Bảng 2.3. Kết quả kiểm thử HTTP bổ sung.*

| Nhóm tình huống | Kết quả |
| --- | --- |
| GET mẫu, dữ liệu rỗng và giao dịch hợp lệ | 6/6, HTTP 200 |
| Các mức ngân sách và trường hợp chưa thiết lập | 8/8, HTTP 200 |
| Sai kiểu nội dung hoặc phương thức | 2/2, HTTP 415 và 405 |
| Cấu trúc dữ liệu hoặc ngân sách sai | 7/7, HTTP 422 |
| Loại, danh mục hoặc số tiền giao dịch sai | 13/13, HTTP 422 |
| Tổng thu hoặc tổng chi vượt giới hạn | 2/2, HTTP 422 |
| **Tổng cộng** | **38/38 ca đạt kết quả mong đợi** |

<a id="muc-2-8"></a>

### 2.8. Tổng kết và bài học kinh nghiệm

Bài tập 2 minh họa cách biểu mẫu, Fetch API và Node-RED phối hợp để gửi và nhận dữ liệu JSON. Khi mở đường dẫn API trực tiếp, trình duyệt gửi GET. Lúc đầu đường dẫn chỉ nhận POST nên cách mở này trả HTTP 405. Phương thức GET được bổ sung để xem kết quả mẫu, còn POST dùng cho dữ liệu do người dùng nhập. Chrome DevTools giúp theo dõi phương thức, địa chỉ và kết quả của từng yêu cầu.

Việc kết nối MariaDB minh họa cách lưu dữ liệu từ biểu mẫu và truy vấn lại để hiển thị sau khi tải trang. Các phép thử thêm, sửa và xóa giúp phân biệt giữa việc giao diện thay đổi và việc dữ liệu đã thực sự được ghi. Tách lưu trữ và phân tích thành hai flow cho phép kiểm tra phép tính bằng dữ liệu giả lập mà không làm thay đổi các giao dịch đang lưu.

---

<a id="ket-luan"></a>

## Kết luận

Bài tập đã triển khai được hai website trên hai tên miền HTTPS bằng Docker Compose, Nginx và Cloudflare Tunnel. Student Portfolio giới thiệu thông tin sinh viên. Personal Finance cho phép lưu giao dịch, xem tổng thu chi, theo dõi cơ cấu chi theo danh mục và nhận cảnh báo ngân sách. Node-RED xử lý yêu cầu phân tích, còn MariaDB giữ dữ liệu giữa các lần mở trang.

Quá trình thực hành bao quát việc đưa website từ máy phát triển ra Internet và kết nối giao diện với dịch vụ phía sau. Kiểm tra riêng Nginx, Tunnel, API và MariaDB giúp xác định lỗi theo từng phần và theo dõi đường đi của dữ liệu từ lúc nhập đến khi hiển thị kết quả.

<a id="ma-nguon"></a>

## Thông tin mã nguồn và triển khai

*Bảng A.1. Địa chỉ triển khai và mã nguồn.*

| Thành phần | Địa chỉ |
| --- | --- |
| GitHub Public | [htphuc-dev/BTL_Web_HoangTruongPhuc](https://github.com/htphuc-dev/BTL_Web_HoangTruongPhuc) |
| Website 1 | [portfolio.htphuc.id.vn](https://portfolio.htphuc.id.vn/) |
| Website 2 | [finance.htphuc.id.vn](https://finance.htphuc.id.vn/) |
| API phân tích | [GET mẫu tại /api/finance/analyze](https://finance.htphuc.id.vn/api/finance/analyze) |

<a id="khoi-chay"></a>

## Hướng dẫn khởi chạy project

1. Mở terminal Ubuntu trong WSL2, bảo đảm Docker Desktop đã khởi động và Ubuntu được tích hợp. Clone repository, sau đó tạo cấu hình môi trường từ mẫu.

   ```bash
   git clone https://github.com/htphuc-dev/BTL_Web_HoangTruongPhuc.git
   cd BTL_Web_HoangTruongPhuc
   cp -n .env.example .env
   chmod 600 .env
   ```

2. Mở `.env` bằng trình soạn thảo, đặt hai mật khẩu MariaDB riêng và giữ `MARIADB_DATABASE=btl_web`, `MARIADB_USER=btl_user` nếu muốn dùng cấu hình mặc định. Điền `CLOUDFLARED_TUNNEL_TOKEN` khi đã có quyền vận hành Tunnel tương ứng. Khởi động các dịch vụ cục bộ.

   ```bash
   docker compose config --quiet
   docker compose up -d
   docker compose ps
   ```

3. Mở Node-RED Editor tại `http://127.0.0.1:1880`. Trong lần cài mới, dùng **Import** để nhập [nodered/flows.json](nodered/flows.json), sau đó **Deploy**. Kiểm tra module `mysql2` trong Function của flow trạng thái. Node-RED cài module khi triển khai nếu cấu hình module ngoài cho phép và môi trường tải được từ npm. Nếu volume đã có flow tương ứng, kiểm tra trước để tránh nhập trùng.
4. Kiểm tra hai Virtual Host cục bộ theo mục 1.5 và mở phpMyAdmin tại `http://127.0.0.1:8081`. Trên máy mới, SQL khởi tạo chạy khi tạo MariaDB volume lần đầu. Với volume đã tồn tại trước bản tích hợp, sao lưu trước rồi áp dụng phần định nghĩa bảng và chỉ mục từ `database/init/init.sql` vào cơ sở dữ liệu hiện có. Tài khoản và mật khẩu của volume đã khởi tạo được quản lý trong MariaDB.
5. Khi có hai Published Application Routes và Token đúng, chạy:

   ```bash
   docker compose --profile tunnel up -d
   docker compose --profile tunnel ps
   docker compose exec -T nginx nginx -t
   ```

   Kiểm tra hai website và endpoint bằng HTTPS thực tế. Với tên miền khác, cập nhật `server_name` và Published Application Routes theo tên miền triển khai.

<a id="tai-lieu"></a>

## Tài liệu tham khảo

1. Microsoft Learn, [Cài đặt WSL](https://learn.microsoft.com/windows/wsl/install).
2. Docker, [Docker Desktop WSL 2 backend](https://docs.docker.com/desktop/features/wsl/) và [Docker Compose](https://docs.docker.com/compose/).
3. Nginx, [Cách Nginx xử lý request](https://nginx.org/en/docs/http/request_processing.html).
4. Cloudflare, [Cài đặt và công bố ứng dụng qua Tunnel](https://developers.cloudflare.com/tunnel/get-started/) và [Khắc phục lỗi Tunnel](https://developers.cloudflare.com/tunnel/troubleshooting/).
5. Node-RED, [Tạo một HTTP endpoint](https://cookbook.nodered.org/http/create-an-http-endpoint).
6. MariaDB, [CREATE TABLE và các ràng buộc dữ liệu](https://mariadb.com/docs/server/reference/sql-statements/data-definition/create/create-table).
7. MDN, [Sử dụng Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch).
