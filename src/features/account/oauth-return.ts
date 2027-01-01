// Google's return replaces the address's hash, so the tab remembers that an account page started the sign-in.
const returnKey = "eden-website-account-sign-in";

export function rememberAccountSignIn() {
	sessionStorage.setItem(returnKey, "1");
}

export function takeAccountSignIn() {
	const pending = sessionStorage.getItem(returnKey) !== null;
	sessionStorage.removeItem(returnKey);
	return pending;
}
