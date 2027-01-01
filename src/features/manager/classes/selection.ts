// The class another screen just made, for the classes screen to open on.
let waiting: string | null = null;

export function selectOnOpen(classId: string) {
	waiting = classId;
}

export function takeSelection() {
	const classId = waiting;
	waiting = null;
	return classId;
}
