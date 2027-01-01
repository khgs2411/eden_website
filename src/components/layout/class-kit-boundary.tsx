import { Component, type ReactNode } from "react";

/** A ClassKit that fails to load or render takes only its own part of the site with it. */
export class ClassKitBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
	state = { failed: false };

	static getDerivedStateFromError() {
		return { failed: true };
	}

	render() {
		return this.state.failed ? null : this.props.children;
	}
}
