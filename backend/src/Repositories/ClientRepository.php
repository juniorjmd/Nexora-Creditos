<?php
declare(strict_types=1);

namespace App\Repositories;

final class ClientRepository extends BaseRepository
{
    public function all(): array
    {
        $rows = $this->fetchAll(
            'SELECT id, client_code, full_name, phone, email, address, total_loaned, interest_accumulated, active_loans, status, created_at
             FROM clients
             ORDER BY full_name ASC'
        );

        return array_map([$this, 'mapClient'], $rows);
    }

    public function create(array $payload): array
    {
        $stmt = $this->db->prepare(
            'INSERT INTO clients (
                client_code,
                full_name,
                phone,
                email,
                address,
                status,
                total_loaned,
                interest_accumulated,
                active_loans
            ) VALUES (
                :client_code,
                :full_name,
                :phone,
                :email,
                :address,
                :status,
                0,
                0,
                0
            )'
        );

        $stmt->execute([
            ':client_code' => $payload['client_code'],
            ':full_name' => $payload['full_name'],
            ':phone' => $payload['phone'],
            ':email' => $payload['email'],
            ':address' => $payload['address'],
            ':status' => $payload['status'],
        ]);

        $created = $this->fetchOne(
            'SELECT id, client_code, full_name, phone, email, address, total_loaned, interest_accumulated, active_loans, status, created_at
             FROM clients
             WHERE id = :id',
            [':id' => (int) $this->db->lastInsertId()]
        );

        return $created !== null ? $this->mapClient($created) : [];
    }

    public function find(int $id): ?array
    {
        $client = $this->fetchOne(
            'SELECT id, client_code, full_name, phone, email, address, total_loaned, interest_accumulated, active_loans, status, created_at
             FROM clients
             WHERE id = :id',
            [':id' => $id]
        );

        if ($client === null) {
            return null;
        }

        $loans = $this->fetchAll(
            'SELECT id, loan_code, principal_amount, daily_interest_amount, accumulated_interest, days_elapsed, start_date, due_date, status
             FROM loans
             WHERE client_id = :client_id
             ORDER BY start_date DESC, id DESC',
            [':client_id' => $id]
        );

        $payments = $this->fetchAll(
            'SELECT p.id, p.payment_code, p.payment_date, p.amount, p.type, l.loan_code
             FROM payments p
             INNER JOIN loans l ON l.id = p.loan_id
             WHERE l.client_id = :client_id
             ORDER BY p.payment_date DESC, p.id DESC',
            [':client_id' => $id]
        );

        $mapped = $this->mapClient($client);
        $mapped['loans'] = array_map(static function (array $loan): array {
            return [
                'id' => (string) $loan['id'],
                'loanId' => (string) $loan['loan_code'],
                'capital' => (float) $loan['principal_amount'],
                'amount' => (float) $loan['principal_amount'],
                'dailyInterest' => (float) $loan['daily_interest_amount'],
                'accumulatedInterest' => (float) $loan['accumulated_interest'],
                'daysElapsed' => (int) $loan['days_elapsed'],
                'startDate' => (string) $loan['start_date'],
                'dueDate' => (string) $loan['due_date'],
                'status' => (string) $loan['status'],
            ];
        }, $loans);
        $mapped['payments'] = array_map(static function (array $payment): array {
            return [
                'id' => (string) $payment['id'],
                'paymentId' => (string) $payment['payment_code'],
                'date' => (string) $payment['payment_date'],
                'amount' => (float) $payment['amount'],
                'type' => (string) $payment['type'],
                'loanId' => (string) $payment['loan_code'],
            ];
        }, $payments);

        return $mapped;
    }

    private function mapClient(array $row): array
    {
        return [
            'id' => (string) $row['id'],
            'name' => (string) $row['full_name'],
            'clientId' => (string) $row['client_code'],
            'phone' => (string) ($row['phone'] ?? ''),
            'email' => (string) ($row['email'] ?? ''),
            'address' => (string) ($row['address'] ?? ''),
            'totalLoaned' => (float) $row['total_loaned'],
            'interestAccumulated' => (float) $row['interest_accumulated'],
            'activeLoans' => (int) $row['active_loans'],
            'status' => (string) $row['status'],
            'createdAt' => (string) $row['created_at'],
        ];
    }
}
