<?php
declare(strict_types=1);

namespace App\Repositories;

final class TransactionRepository extends BaseRepository
{
    public function all(): array
    {
        $rows = $this->fetchAll(
            'SELECT id, transaction_type, title, amount, transaction_date, notes, created_at
             FROM transactions
             ORDER BY transaction_date DESC, id DESC'
        );

        return array_map([$this, 'mapTransaction'], $rows);
    }

    public function create(array $payload): array
    {
        $stmt = $this->db->prepare(
            'INSERT INTO transactions (transaction_type, title, amount, transaction_date, notes)
             VALUES (:transaction_type, :title, :amount, :transaction_date, :notes)'
        );
        $stmt->execute([
            ':transaction_type' => $payload['type'],
            ':title' => $payload['title'],
            ':amount' => $payload['amount'],
            ':transaction_date' => $payload['transaction_date'],
            ':notes' => $payload['notes'],
        ]);

        $created = $this->fetchOne(
            'SELECT id, transaction_type, title, amount, transaction_date, notes, created_at
             FROM transactions
             WHERE id = :id',
            [':id' => (int) $this->db->lastInsertId()]
        );

        return $created !== null ? $this->mapTransaction($created) : [];
    }

    private function mapTransaction(array $row): array
    {
        return [
            'id' => (int) $row['id'],
            'type' => (string) $row['transaction_type'],
            'title' => (string) $row['title'],
            'amount' => (float) $row['amount'],
            'transaction_date' => (string) $row['transaction_date'],
            'notes' => $row['notes'] !== null ? (string) $row['notes'] : null,
            'created_at' => (string) $row['created_at'],
        ];
    }
}
