import { useProductContext } from "@class-kit/react";
import { useCallback, useEffect, useState } from "react";

export type ProfileValues = {
	name: string;
	phone: string;
	/** `YYYY-MM-DD`, kept in the profile's metadata as `birth_date`. */
	birthDate: string;
};

type ProfileState = { kind: "loading" } | { kind: "failed" } | { kind: "loaded"; values: ProfileValues };

export function useProfile() {
	const { client } = useProductContext();
	const [attempt, setAttempt] = useState(0);
	const [state, setState] = useState<ProfileState>({ kind: "loading" });

	useEffect(() => {
		let current = true;
		async function load(): Promise<ProfileState> {
			const response = await client!.profile.get();
			if (response.error) return { kind: "failed" };
			const { display_name, phone_number, metadata } = response.data.user;
			const birthDate = typeof metadata?.birth_date === "string" ? metadata.birth_date : "";
			return { kind: "loaded", values: { name: display_name ?? "", phone: phone_number ?? "", birthDate } };
		}
		load()
			.catch((): ProfileState => ({ kind: "failed" }))
			.then((next) => current && setState(next));
		return () => {
			current = false;
		};
	}, [client, attempt]);

	const reload = useCallback(() => {
		setState({ kind: "loading" });
		setAttempt((count) => count + 1);
	}, []);

	async function save(values: ProfileValues) {
		const saved = { name: values.name.trim(), phone: values.phone.trim(), birthDate: values.birthDate };
		try {
			const response = await client!.profile.update({
				displayName: saved.name,
				phoneNumber: saved.phone || null,
				metadata: { birth_date: saved.birthDate || null },
			});
			if (response.error) return false;
		} catch {
			return false;
		}
		setState({ kind: "loaded", values: saved });
		return true;
	}

	return { state, reload, save };
}
