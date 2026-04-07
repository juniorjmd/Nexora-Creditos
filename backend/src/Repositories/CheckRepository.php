<?php
declare(strict_types=1);

namespace App\Repositories;

final class CheckRepository extends BaseRepository
{
    public function all(): array
    {
        $rows = $this->fetchAll(
            'SELECT ch.id, ch.check_code, ch.check_number, ch.bank_name, c.full_name, ch.amount, ch.interest_amount, ch.issue_date, ch.due_date, ch.status, l.loan_code
             FROM checks ch
             INNER JOIN clients c ON c.id = ch.client_id
             INNER JOIN loans l ON l.id = ch.loan_id
             ORDER BY ch.due_date ASC, ch.id ASC'
        );

        return array_map(static function (array $row): array {
            return [
                'id' => (string) $row['id'],
                'checkId' => (string) $row['check_code'],
                'checkNumber' => (string) $row['check_number'],
                'bank' => (string) $row['bank_name'],
                'clientName' => (string) $row['full_name'],
                'amount' => (float) $row['amount'],
                'interest' => (float) $row['interest_amount'],
                'issueDate' => (string) $row['issue_date'],
                'dueDate' => (string) $row['due_date'],
                'status' => (string) $row['status'],
                'loanId' => (string) $row['loan_code'],
            ];
        }, $rows);
    }
}
