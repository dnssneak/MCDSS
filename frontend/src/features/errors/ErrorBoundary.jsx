// Shows GL-06 instead of the page when its first load fails on the server (see useLoad), or when
// the page itself crashes. Trying again, or opening another page, starts the page again.
import { Component } from "react";
import ServerErrorPage from "./ServerErrorPage.jsx";

// React only supports this as a class.
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(previous) {
    if (this.state.failed && previous.pathname !== this.props.pathname) this.reset();
  }

  reset = () => this.setState({ failed: false });

  render() {
    return this.state.failed ? <ServerErrorPage onRetry={this.reset} /> : this.props.children;
  }
}
