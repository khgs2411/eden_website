import { useProductContext, type ProductUserListItem } from "@class-kit/react";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { buttonClass } from "../button";
import { Problem } from "../failure";
import { FormDialog } from "../form-dialog";
import { Panes } from "../panes";
import { Failed, Loading } from "../screen-state";
import { Table } from "../table";
import { useLoad } from "../use-load";

function isManager(user: ProductUserListItem) {
	return user.role === "manager" || !!user.roles?.some((role) => role.role_key === "manager" && role.status === "active");
}

export function TeamScreen() {
	const { t } = useTranslation("manager");
	const { client, session } = useProductContext();
	const api = client!.management.users;
	const ownId = session?.user.id;
	const load = useCallback(async () => {
		const [{ users }, { roles }] = await Promise.all([api.list(), api.roles.listAssignable()]);
		return { users, roles };
	}, [api]);
	const { data, failure, retry, refresh } = useLoad(load);
	const [dialog, setDialog] = useState<{ kind: "add" } | { kind: "remove"; user: ProductUserListItem } | null>(null);
	const close = () => setDialog(null);

	async function assign(userId: string, key: "manager" | "user") {
		if (userId === ownId) throw new Problem("team.own");
		const role = data?.roles.find((role) => role.key === key);
		if (!role) throw new Problem("team.roleMissing");
		await api.roles.assign({ userId, roleId: role.id });
		await refresh();
		return t("team.saved");
	}

	return (
		<>
			<Panes onBack={close} list={
				<>
					<div className="flex flex-wrap items-center justify-between gap-3">
						<h1 className="font-display text-[2.1rem] leading-tight font-bold">{t("team.title")}</h1>
						{data && <button type="button" className={buttonClass("go")} onClick={() => setDialog({ kind: "add" })}>{t("team.add")}</button>}
					</div>
					{failure ? <Failed message={t(failure)} onRetry={retry} /> : !data ? <Loading /> : (
						<Table rows={data.users.filter(isManager).map((user) => ({ ...user, id: user.user_id }))} columns={[
							{ key: "name", label: t("team.name"), cell: (user) => <>{user.display_name ?? user.email}{user.id === ownId && <span className="ms-2 text-sm text-muted-foreground">{t("team.own")}</span>}</> },
							{ key: "email", label: t("team.email"), cell: (user) => <span dir="ltr">{user.email}</span> },
							{ key: "action", label: t("team.actions"), cell: (user) => user.id !== ownId && <button type="button" className={buttonClass()} onClick={() => setDialog({ kind: "remove", user })}>{t("team.remove")}</button> },
						]} />
					)}
				</>
			} />
			{dialog?.kind === "add" && data && <AddManager users={data.users.filter((user) => !isManager(user) && user.user_id !== ownId && user.status === "active")} onAssign={(id) => assign(id, "manager")} onClose={close} />}
			{dialog?.kind === "remove" && <FormDialog title={t("team.remove")} text={t("team.removeText", { person: dialog.user.display_name ?? dialog.user.email })} submit="team.remove" tone="bad" onClose={close} onSubmit={() => assign(dialog.user.user_id, "user")} />}
		</>
	);
}

function AddManager({ users, onAssign, onClose }: { users: ProductUserListItem[]; onAssign: (id: string) => Promise<string>; onClose: () => void }) {
	const { t } = useTranslation("manager");
	const [search, setSearch] = useState("");
	const [selected, setSelected] = useState("");
	const matching = users.filter((user) => [user.display_name, user.email].some((value) => value?.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())));
	return (
		<FormDialog title={t("team.add")} text={t("team.addText")} submit="team.confirm" onClose={onClose}
			onSubmit={() => {
				if (!matching.some((user) => user.user_id === selected)) throw new Problem("team.choose");
				return onAssign(selected);
			}}>
			<label className="grid gap-1 sm:col-span-2">
				{t("team.search")}
				<input type="search" name="search" className="min-h-11 rounded border border-border bg-background px-3" value={search} onChange={(event) => { setSearch(event.target.value); setSelected(""); }} />
			</label>
			<fieldset className="grid gap-2 sm:col-span-2">
				<legend className="sr-only">{t("team.choose")}</legend>
				{matching.length ? matching.map((user) => (
					<label key={user.user_id} className="flex min-h-11 items-center gap-3 border-b border-border py-2">
						<input type="radio" name="manager" value={user.user_id} checked={selected === user.user_id} onChange={() => setSelected(user.user_id)} />
						<span className="min-w-0 break-words">{user.display_name}<br /><span dir="ltr">{user.email}</span></span>
					</label>
				)) : <p>{t("team.empty")}</p>}
			</fieldset>
		</FormDialog>
	);
}
