import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Column<Row> = { key: string; label: string; wideOnly?: boolean; cell: (row: Row) => ReactNode };

/** A list of rows. With `onSelect` a row opens a detail, and its first cell is its button for the keyboard. */
export function Table<Row extends { id: string }>({
	columns,
	rows,
	selected,
	onSelect,
	group,
}: {
	columns: Column<Row>[];
	rows: Row[];
	selected?: string;
	onSelect?: (row: Row) => void;
	/** A heading above each run of rows that share it. */
	group?: (row: Row) => string;
}) {
	const hidden = (column: Column<Row>) => column.wideOnly && "hidden min-[1000px]:table-cell";
	return (
		<table className="mt-4 w-full border-collapse text-start">
			<thead>
				<tr>
					{columns.map((column) => (
						<th
							key={column.key}
							className={cn("border-b border-border px-2.5 pb-2 text-start text-sm font-semibold text-muted-foreground", hidden(column))}>
							{column.label}
						</th>
					))}
				</tr>
			</thead>
			<tbody>
				{rows.map((row, position) => (
					<Fragment key={row.id}>
						{group && (!position || group(row) !== group(rows[position - 1])) && (
							<tr>
								<th colSpan={columns.length} className="px-2.5 pt-5 pb-1 text-start font-display text-lg font-bold">
									{group(row)}
								</th>
							</tr>
						)}
						<tr
							className={cn(onSelect && "cursor-pointer hover:bg-muted", row.id === selected && "bg-muted")}
							onClick={onSelect && (() => onSelect(row))}>
							{columns.map((column, index) => (
								<td
									key={column.key}
									className={cn(
										"border-b border-border px-2.5 py-2.75 break-words",
										index === 0 && row.id === selected && "border-s-4 border-s-accent-foreground",
										hidden(column),
									)}>
									{index === 0 && onSelect ? (
										<button
											type="button"
											aria-current={row.id === selected || undefined}
											className="cursor-pointer text-start text-base font-semibold">
											{column.cell(row)}
										</button>
									) : (
										column.cell(row)
									)}
								</td>
							))}
						</tr>
					</Fragment>
				))}
			</tbody>
		</table>
	);
}
