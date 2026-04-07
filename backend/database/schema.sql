SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS checks;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS loans;
DROP TABLE IF EXISTS clients;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE clients (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    client_code VARCHAR(30) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(40) NULL,
    email VARCHAR(150) NULL,
    address VARCHAR(255) NULL,
    status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
    total_loaned DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    interest_accumulated DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    active_loans INT UNSIGNED NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_clients_client_code (client_code),
    UNIQUE KEY uq_clients_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE loans (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    loan_code VARCHAR(30) NOT NULL,
    client_id INT UNSIGNED NOT NULL,
    principal_amount DECIMAL(14,2) NOT NULL,
    daily_interest_amount DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    daily_interest_rate DECIMAL(8,4) NOT NULL DEFAULT 0.0000,
    accumulated_interest DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    days_elapsed INT UNSIGNED NOT NULL DEFAULT 0,
    term_days INT UNSIGNED NOT NULL DEFAULT 30,
    start_date DATE NOT NULL,
    due_date DATE NOT NULL,
    status ENUM('active', 'paid', 'overdue', 'extended') NOT NULL DEFAULT 'active',
    notes TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_loans_loan_code (loan_code),
    KEY idx_loans_client_status (client_id, status),
    CONSTRAINT fk_loans_client
        FOREIGN KEY (client_id) REFERENCES clients(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE payments (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    payment_code VARCHAR(30) NOT NULL,
    loan_id INT UNSIGNED NOT NULL,
    payment_date DATE NOT NULL,
    amount DECIMAL(14,2) NOT NULL,
    type ENUM('payment', 'interest', 'principal') NOT NULL DEFAULT 'payment',
    notes TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_payments_payment_code (payment_code),
    KEY idx_payments_loan_date (loan_id, payment_date),
    CONSTRAINT fk_payments_loan
        FOREIGN KEY (loan_id) REFERENCES loans(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE checks (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    check_code VARCHAR(30) NOT NULL,
    loan_id INT UNSIGNED NOT NULL,
    client_id INT UNSIGNED NOT NULL,
    check_number VARCHAR(40) NOT NULL,
    bank_name VARCHAR(120) NOT NULL,
    amount DECIMAL(14,2) NOT NULL,
    interest_amount DECIMAL(14,2) NOT NULL DEFAULT 0.00,
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    status ENUM('pending', 'cleared', 'overdue', 'extended') NOT NULL DEFAULT 'pending',
    notes TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_checks_check_code (check_code),
    UNIQUE KEY uq_checks_check_number (check_number),
    KEY idx_checks_status_due (status, due_date),
    CONSTRAINT fk_checks_loan
        FOREIGN KEY (loan_id) REFERENCES loans(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT fk_checks_client
        FOREIGN KEY (client_id) REFERENCES clients(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE transactions (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    transaction_type ENUM('expense', 'loan', 'payment', 'interest', 'check') NOT NULL,
    title VARCHAR(180) NOT NULL,
    amount DECIMAL(14,2) NOT NULL,
    transaction_date DATE NOT NULL,
    notes TEXT NULL,
    client_id INT UNSIGNED NULL,
    loan_id INT UNSIGNED NULL,
    payment_id INT UNSIGNED NULL,
    check_id INT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_transactions_date_type (transaction_date, transaction_type),
    KEY idx_transactions_client (client_id),
    KEY idx_transactions_loan (loan_id),
    CONSTRAINT fk_transactions_client
        FOREIGN KEY (client_id) REFERENCES clients(id)
        ON DELETE SET NULL
        ON UPDATE CASCADE,
    CONSTRAINT fk_transactions_loan
        FOREIGN KEY (loan_id) REFERENCES loans(id)
        ON DELETE SET NULL
        ON UPDATE CASCADE,
    CONSTRAINT fk_transactions_payment
        FOREIGN KEY (payment_id) REFERENCES payments(id)
        ON DELETE SET NULL
        ON UPDATE CASCADE,
    CONSTRAINT fk_transactions_check
        FOREIGN KEY (check_id) REFERENCES checks(id)
        ON DELETE SET NULL
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO clients (
    client_code,
    full_name,
    phone,
    email,
    address,
    status,
    total_loaned,
    interest_accumulated,
    active_loans
) VALUES
('CLI-001', 'John Anderson', '+1 (555) 123-4567', 'john.anderson@email.com', '123 Main St, New York, NY 10001', 'active', 45000.00, 8850.00, 2),
('CLI-002', 'Sarah Martinez', '+1 (555) 234-5678', 'sarah.m@email.com', '85 Sunset Ave, Miami, FL 33101', 'active', 32000.00, 6200.00, 1),
('CLI-003', 'Michael Chen', '+1 (555) 345-6789', 'm.chen@email.com', '500 Market St, San Francisco, CA 94103', 'active', 58000.00, 12400.00, 1),
('CLI-004', 'Emily Rodriguez', '+1 (555) 456-7890', 'emily.r@email.com', '742 Pine Rd, Austin, TX 73301', 'inactive', 0.00, 0.00, 0),
('CLI-005', 'David Thompson', '+1 (555) 567-8901', 'd.thompson@email.com', '21 Lake View Dr, Chicago, IL 60601', 'active', 28500.00, 5100.00, 1);

INSERT INTO loans (
    loan_code,
    client_id,
    principal_amount,
    daily_interest_amount,
    daily_interest_rate,
    accumulated_interest,
    days_elapsed,
    term_days,
    start_date,
    due_date,
    status,
    notes
) VALUES
('L-001', 1, 25000.00, 250.00, 1.0000, 5250.00, 21, 30, '2026-02-05', '2026-03-07', 'active', 'Prestamo activo principal del cliente John Anderson.'),
('L-002', 1, 20000.00, 180.00, 0.9000, 3600.00, 20, 30, '2026-02-06', '2026-03-08', 'active', 'Segundo prestamo activo del cliente John Anderson.'),
('L-003', 2, 32000.00, 320.00, 1.0000, 6400.00, 20, 30, '2026-02-06', '2026-03-08', 'active', 'Prestamo operativo de Sarah Martinez.'),
('L-004', 3, 18000.00, 180.00, 1.0000, 3780.00, 21, 28, '2026-02-05', '2026-03-05', 'extended', 'Prestamo extendido para Michael Chen.'),
('L-005', 5, 28500.00, 285.00, 1.0000, 6270.00, 22, 21, '2026-02-04', '2026-02-25', 'overdue', 'Prestamo vencido pendiente de regularizacion.');

INSERT INTO payments (
    payment_code,
    loan_id,
    payment_date,
    amount,
    type,
    notes
) VALUES
('P-001', 1, '2026-02-24', 5000.00, 'payment', 'Pago parcial registrado en detalle de cliente.'),
('P-002', 2, '2026-02-20', 3500.00, 'payment', 'Pago parcial del segundo prestamo.'),
('P-003', 1, '2026-02-15', 2800.00, 'interest', 'Pago de interes del prestamo L-001.'),
('P-004', 1, '2026-02-10', 4200.00, 'payment', 'Pago inicial del prestamo L-001.');

INSERT INTO checks (
    check_code,
    loan_id,
    client_id,
    check_number,
    bank_name,
    amount,
    interest_amount,
    issue_date,
    due_date,
    status,
    notes
) VALUES
('CHK-001', 1, 1, '1234567', 'Bank of America', 5000.00, 250.00, '2026-02-15', '2026-02-28', 'pending', 'Cheque asociado al prestamo L-001.'),
('CHK-002', 3, 2, '2345678', 'Chase Bank', 3500.00, 180.00, '2026-02-18', '2026-02-26', 'pending', 'Cheque pendiente de cobro.'),
('CHK-003', 4, 3, '3456789', 'Wells Fargo', 7200.00, 360.00, '2026-02-10', '2026-02-25', 'overdue', 'Cheque vencido que requiere seguimiento.'),
('CHK-004', 5, 5, '4567890', 'Citibank', 4800.00, 240.00, '2026-02-12', '2026-03-02', 'extended', 'Cheque extendido por 30 dias.'),
('CHK-005', 3, 4, '5678901', 'US Bank', 6300.00, 315.00, '2026-02-20', '2026-02-26', 'pending', 'Cheque de Emily Rodriguez usado para pruebas UI.'),
('CHK-006', 1, 1, '6789012', 'Bank of America', 2800.00, 140.00, '2026-02-08', '2026-02-22', 'cleared', 'Cheque ya cobrado.');

INSERT INTO transactions (
    transaction_type,
    title,
    amount,
    transaction_date,
    notes,
    client_id,
    loan_id,
    payment_id,
    check_id
) VALUES
('loan', 'Desembolso prestamo L-001', 25000.00, '2026-02-05', 'Capital entregado a John Anderson.', 1, 1, NULL, NULL),
('loan', 'Desembolso prestamo L-002', 20000.00, '2026-02-06', 'Segundo capital entregado a John Anderson.', 1, 2, NULL, NULL),
('loan', 'Desembolso prestamo L-003', 32000.00, '2026-02-06', 'Capital entregado a Sarah Martinez.', 2, 3, NULL, NULL),
('loan', 'Desembolso prestamo L-004', 18000.00, '2026-02-05', 'Capital entregado a Michael Chen.', 3, 4, NULL, NULL),
('loan', 'Desembolso prestamo L-005', 28500.00, '2026-02-04', 'Capital entregado a David Thompson.', 5, 5, NULL, NULL),
('payment', 'Pago cliente John Anderson', 4200.00, '2026-02-10', 'Pago aplicado al prestamo L-001.', 1, 1, 4, NULL),
('interest', 'Pago de interes L-001', 2800.00, '2026-02-15', 'Interes recibido del prestamo L-001.', 1, 1, 3, NULL),
('payment', 'Pago cliente Sarah Martinez', 3500.00, '2026-02-20', 'Pago aplicado al prestamo L-002.', 1, 2, 2, NULL),
('payment', 'Pago cliente John Anderson', 5000.00, '2026-02-24', 'Pago parcial aplicado al prestamo L-001.', 1, 1, 1, NULL),
('check', 'Cheque Bank of America 1234567', 5000.00, '2026-02-15', 'Cheque pendiente asociado al prestamo L-001.', 1, 1, NULL, 1),
('check', 'Cheque Chase Bank 2345678', 3500.00, '2026-02-18', 'Cheque pendiente asociado al prestamo L-003.', 2, 3, NULL, 2),
('check', 'Cheque Wells Fargo 3456789', 7200.00, '2026-02-10', 'Cheque vencido asociado al prestamo L-004.', 3, 4, NULL, 3),
('check', 'Cheque Citibank 4567890', 4800.00, '2026-02-12', 'Cheque extendido asociado al prestamo L-005.', 5, 5, NULL, 4),
('check', 'Cheque US Bank 5678901', 6300.00, '2026-02-20', 'Cheque pendiente asociado al prestamo L-003.', 4, 3, NULL, 5),
('check', 'Cheque Bank of America 6789012', 2800.00, '2026-02-08', 'Cheque ya cobrado asociado al prestamo L-001.', 1, 1, NULL, 6),
('interest', 'Interes generado Feb 19', 450.00, '2026-02-19', 'Serie para grafica del dashboard.', NULL, NULL, NULL, NULL),
('interest', 'Interes generado Feb 20', 520.00, '2026-02-20', 'Serie para grafica del dashboard.', NULL, NULL, NULL, NULL),
('interest', 'Interes generado Feb 21', 480.00, '2026-02-21', 'Serie para grafica del dashboard.', NULL, NULL, NULL, NULL),
('interest', 'Interes generado Feb 22', 650.00, '2026-02-22', 'Serie para grafica del dashboard.', NULL, NULL, NULL, NULL),
('interest', 'Interes generado Feb 23', 720.00, '2026-02-23', 'Serie para grafica del dashboard.', NULL, NULL, NULL, NULL),
('interest', 'Interes generado Feb 24', 780.00, '2026-02-24', 'Serie para grafica del dashboard.', NULL, NULL, NULL, NULL),
('interest', 'Interes generado Feb 25', 850.00, '2026-02-25', 'Serie para grafica del dashboard.', NULL, NULL, NULL, NULL),
('interest', 'Interes generado Feb 26', 920.00, '2026-02-26', 'Serie para grafica del dashboard.', NULL, NULL, NULL, NULL);
