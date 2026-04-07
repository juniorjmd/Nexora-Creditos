<?php
declare(strict_types=1);

namespace App\Repositories;

final class LoanRepository extends BaseRepository
{
    public function all(): array
    {
        $rows = $this->fetchAll(
            'SELECT l.id, l.loan_code, c.full_name, c.client_code, l.principal_amount, l.daily_interest_amount, l.accumulated_interest, l.days_elapsed, l.start_date, l.due_date, l.status
             FROM loans l
             INNER JOIN clients c ON c.id = l.client_id
             ORDER BY l.start_date DESC, l.id DESC'
        );

        return array_map(static function (array $row): array {
            return [
                'id' => (string) $row['id'],
                'loanId' => (string) $row['loan_code'],
                'clientName' => (string) $row['full_name'],
                'clientId' => (string) $row['client_code'],
                'capital' => (float) $row['principal_amount'],
                'dailyInterest' => (float) $row['daily_interest_amount'],
                'accumulatedInterest' => (float) $row['accumulated_interest'],
                'daysElapsed' => (int) $row['days_elapsed'],
                'startDate' => (string) $row['start_date'],
                'dueDate' => (string) $row['due_date'],
                'status' => (string) $row['status'],
            ];
        }, $rows);
    }
}
