import { Component, type ReactNode } from "react";

/** A figure is an enhancement: if its chunk or render fails, the case study around it must still read. */
export default class FigureBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <p className="border border-rule bg-card p-5 text-sm text-muted">
        The interactive figure didn't load. Reload the page to try again.
      </p>
    );
  }
}
