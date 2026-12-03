-- MariaDB chọn cơ sở dữ liệu từ MARIADB_DATABASE khi chạy tệp khởi tạo.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS transactions (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(7) CHARACTER SET ascii NOT NULL,
    category VARCHAR(50) NOT NULL,
    amount DECIMAL(18, 2) NOT NULL,
    transaction_date DATE NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT chk_transactions_name CHECK (name REGEXP '[^[:space:]]'),
    CONSTRAINT chk_transactions_type CHECK (BINARY type IN ('income', 'expense')),
    CONSTRAINT chk_transactions_category CHECK (category REGEXP '[^[:space:]]'),
    CONSTRAINT chk_transactions_amount CHECK (
        amount BETWEEN 1 AND 9007199254740991 AND amount = FLOOR(amount)
    ),
    CONSTRAINT chk_transactions_date CHECK (
        YEAR(transaction_date) >= 1000
        AND MONTH(transaction_date) BETWEEN 1 AND 12
        AND DAYOFMONTH(transaction_date) >= 1
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS finance_workspaces (
    owner_key BINARY(32) NOT NULL,
    revision INT UNSIGNED NOT NULL DEFAULT 0,
    budget DECIMAL(18, 2) NULL,
    PRIMARY KEY (owner_key),
    CONSTRAINT chk_finance_workspaces_budget CHECK (
        budget BETWEEN 1 AND 9007199254740991 AND budget = FLOOR(budget)
    )
) ENGINE=InnoDB;

-- Những giao dịch có sẵn giữ owner_key và client_id bằng NULL.
ALTER TABLE transactions
    ADD COLUMN IF NOT EXISTS owner_key BINARY(32) NULL,
    ADD COLUMN IF NOT EXISTS client_id VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NULL,
    ADD UNIQUE INDEX IF NOT EXISTS uq_transactions_owner_client (owner_key, client_id);

-- Chỉ thêm giao dịch giả lập khi bảng trống.
INSERT INTO transactions (name, type, category, amount, transaction_date)
SELECT sample.transaction_name, sample.transaction_type, sample.category, sample.amount, sample.transaction_date
FROM (
    SELECT '[Mẫu] Lương tháng 11' AS transaction_name, 'income' AS transaction_type,
           'Lương' AS category, 5000000 AS amount, '2026-11-01' AS transaction_date
    UNION ALL SELECT '[Mẫu] Học bổng', 'income', 'Học bổng', 750000, '2026-11-02'
    UNION ALL SELECT '[Mẫu] Bữa trưa', 'expense', 'Ăn uống', 150000, '2026-11-03'
    UNION ALL SELECT '[Mẫu] Vé xe', 'expense', 'Di chuyển', 200000, '2026-11-04'
    UNION ALL SELECT '[Mẫu] Sách lập trình', 'expense', 'Học tập', 350000, '2026-11-05'
    UNION ALL SELECT '[Mẫu] Bữa tối', 'expense', 'Ăn uống', 100000, '2026-11-06'
) AS sample
WHERE NOT EXISTS (SELECT 1 FROM transactions);
