import { useTranslation } from "react-i18next";
import { Tag } from "../tag";
import { stateOf, type ClassState, type Lesson } from "./class-model";

const tones = { published: "plain", draft: "dash", cancelled: "bad", started: "hot", ended: "plain" } as const satisfies Record<ClassState, string>;

export function ClassTag({ lesson }: { lesson: Lesson }) {
	const { t } = useTranslation("manager");
	const state = stateOf(lesson);
	return <Tag tone={tones[state]}>{t(`classes.state.${state}`)}</Tag>;
}
