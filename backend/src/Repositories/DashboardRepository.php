<?php
declare(strict_types=1);

namespace App\Repositories;

final class DashboardRepository extends BaseRepository
{
    public function summary(): array
    {
        $capital = $this->fetchOne(
            'SELECT COALESCE(SUM(principal_amount), 0) AS total
             FROM loans
             WHERE status IN ("active", "overdue", "extended")'
        );

        $todayInterest = $this->fetchOne(
            'SELECT COALESCE(amount, 0) AS total
             FROM transactions
             WHERE transaction_type = "interest"
             ORDER BY transaction_date DESC, id DESC
             LIMIT 1'
        );

        $accumulatedInterest = $this->fetchOne(
            'SELECT COALESCE(SUM(accumulated_interest), 0) AS total
             FROM loans'
        );

        $checksDueToday = $this->fetchOne(
            'SELECT COUNT(*) AS total
             FROM checks
             WHERE status = "pending" AND due_date = CURDATE()'
        );

        $overdueChecks = $this->fetchOne(
            'SELECT COUNT(*) AS total
             FROM checks
             WHERE status = "overdue"'
        );

        $recentTransactions = $this->fetchAll(
            'SELECT id, transaction_type, title, amount, transaction_date, notes, created_at
             FROM transactions
             ORDER BY transaction_date DESC, id DESC
             LIMIT 8'
        );

        $capitalGrowth = $this->fetchAll(
            'SELECT
                transaction_date AS date,
                SUM(amount) OVER (ORDER BY transaction_date ASC, id ASC) AS value
             FROM transactions
             WHERE transaction_type = "loan"
             ORDER BY transaction_date ASC, id ASC'
        );

        $dailyInterest = $this->fetchAll(
            'SELECT transaction_date AS date, SUM(amount) AS interest
             FROM transactions
             WHERE transaction_type = "interest"
             GROUP BY transaction_date
             ORDER BY transaction_date ASC'
        );

        return [
            'kpis' => [
                'capitalOnStreet' => (float) ($capital['total'] ?? 0),
                'todayInterest' => (float) ($todayInterest['total'] ?? 0),
                'accumulatedInterest' => (float) ($accumulatedInterest['total'] ?? 0),
                'checksDueToday' => (int) ($checksDueToday['total'] ?? 0),
                'overdueChecks' => (int) ($overdueChecks['total'] ?? 0),
            ],
            'capitalGrowth' => array_map(static function (array $row): array {
                return [
                    'date' => (string) $row['date'],
                    'value' => (float) $row['value'],
                ];
            }, $capitalGrowth),
            'dailyInterest' => array_map(static function (array $row): array {
                return [
                    'date' => (string) $row['date'],
                    'interest' => (float) $row['interest'],
                ];
            }, $dailyInterest),
            'recentTransactions' => array_map(static function (array $row): array {
                return [
                    'id' => (int) $row['id'],
                    'type' => (string) $row['transaction_type'],
                    'title' => (string) $row['title'],
                    'amount' => (float) $row['amount'],
                    'transaction_date' => (string) $row['transaction_date'],
                    'notes' => $row['notes'] !== null ? (string) $row['notes'] : null,
                    'created_at' => (string) $row['created_at'],
                ];
            }, $recentTransactions),
        ];
    }
}
