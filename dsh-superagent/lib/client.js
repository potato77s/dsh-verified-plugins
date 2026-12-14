window.__ModuleLoader__.load({
	id: "dsh-superagent",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_dom = require("react-dom");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/navigation.ts
		/**
		* Thrown by `openKnownSession` when the host Session catalog is not ready or does not list the target Session.
		* The management panel catches it to display a localized error message.
		*/
		var SessionNavigationError = class extends Error {
			code;
			constructor(code) {
				super(code);
				this.code = code;
			}
		};
		/** Select `id` in the workspace once the catalog lists it, unless aborted first. */
		async function openKnownSession(sessions, id, open, signal) {
			if (signal.aborted) return false;
			if (sessions.list.getSnapshot().phase !== "ready" || !sessions.list.getSnapshot().byId[id]) await sessions.refresh();
			if (signal.aborted) return false;
			const list = sessions.list.getSnapshot();
			if (list.phase !== "ready") throw new SessionNavigationError("not-ready");
			if (!list.byId[id]) throw new SessionNavigationError("not-listed");
			open(id);
			return true;
		}
		//#endregion
		//#region src/client/controls.tsx
		/**
		* Context-free UI primitives styled with `--dsw-alias-*` tokens.
		* Mirrors DSH ui-primitives markup and keyboard behavior without coupling to its internal package API.
		*/
		const cx = (...names) => names.filter(Boolean).join(" ");
		const ICON_PATHS = {
			"chevron-left": "M15 5l-7 7 7 7",
			"chevron-right": "M9 5l7 7-7 7",
			"chevron-down": "M5 9l7 7 7-7",
			"chevron-up": "M5 15l7-7 7 7",
			search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",
			question: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01",
			plus: "M12 5v14M5 12h14",
			trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
			refresh: "M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5",
			clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
			history: "M3.5 12a8.5 8.5 0 1 0 2.5-6M3.5 4v4h4M12 8v4l3 2",
			shield: "M12 3l7 3v6c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z",
			decision: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.5 12.5l2.5 2.5 4.5-5",
			message: "M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-5 4V6a1 1 0 0 1 1-1z",
			inbox: "M4 13l2.5-8h11l2.5 8M4 13v6h16v-6M4 13h5l1 2h4l1-2h5",
			hash: "M10 4L8 20M16 4l-2 16M5 9h15M4 15h15",
			filter: "M4 5h16l-6 7.5V18l-4 2v-7.5z",
			user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5",
			close: "M6 6l12 12M18 6L6 18",
			settings: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4",
			external: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
			session: "M4 5h16v14H4zM8 10l3 2-3 2M13 15h3",
			stop: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5h5v5h-5z",
			pause: "M9 6v12M15 6v12",
			play: "M8 5l11 7-11 7z",
			unsubscribe: "M6 16v-5a6 6 0 0 1 10-4.5M18 11v5l2 2H8M10 20h4M4 4l16 16",
			dismiss: "M4 4l16 16M9.9 5.2A9 9 0 0 1 21 12a12 12 0 0 1-2.4 3.2M6.3 6.4A12 12 0 0 0 3 12c2 4 5.5 6 9 6 1.4 0 2.7-.3 3.9-.9",
			pull: "M7 4a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 8v8M7 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM17 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM17 16V9a2 2 0 0 0-2-2h-4M13 5l-2 2 2 2",
			copy: "M9 9h10v11H9zM5 15V4h10",
			review: "M9 4h6v3H9zM7 5H5v15h14V5h-2M9 13l2 2 4-4",
			ask: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01",
			alert: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.5v5.5M12 16.5h.01",
			running: "M12 3a9 9 0 1 0 9 9",
			blocked: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.6 5.6l12.8 12.8",
			queue: "M4 6h16M4 12h16M4 18h10"
		};
		function Icon({ name, size = 16 }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: 1.8,
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: ICON_PATHS[name] })
			});
		}
		function Button({ variant = "ghost", size = "md", icon, className, children, type = "button", ...rest }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type,
				className: cx("dt-btn", `dt-btn-${variant}`, `dt-btn-${size}`, className),
				...rest,
				children: [icon !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dt-btn-icon",
					children: icon
				}), children]
			});
		}
		function Tag({ tone = "outline", title, children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "dt-tag",
				"data-tone": tone,
				title,
				children
			});
		}
		function Pill({ active, onClick, children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: cx("dt-pill", active && "dt-pill-active"),
				"aria-pressed": active,
				onClick,
				children
			});
		}
		function walk(event, values, value, onChange) {
			const index = values.indexOf(value);
			const next = {
				ArrowRight: index + 1,
				ArrowLeft: index - 1,
				Home: 0,
				End: values.length - 1
			}[event.key];
			if (next === void 0) return;
			event.preventDefault();
			const target = values[(next + values.length) % values.length];
			if (target !== value) onChange(target);
			const list = event.currentTarget;
			requestAnimationFrame(() => list.querySelector("[role=\"tab\"][aria-selected=\"true\"]")?.focus());
		}
		/** Page-level tab bar that re-emits `onChange` when clicking the active tab so callers can reset to the tab root. */
		function SegmentedTabs({ items, value, onChange, label, className }) {
			const list = (0, react.useRef)(null);
			const [more, setMore] = (0, react.useState)();
			const measure = (0, react.useCallback)(() => {
				const element = list.current;
				if (!element) return;
				const start = element.scrollLeft > 1, end = element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
				setMore(start && end ? "both" : start ? "start" : end ? "end" : void 0);
			}, []);
			(0, react.useEffect)(() => {
				measure();
				if (!list.current || typeof ResizeObserver === "undefined") return;
				const observer = new ResizeObserver(measure);
				observer.observe(list.current);
				for (const tab of list.current.children) observer.observe(tab);
				return () => {
					observer.disconnect();
				};
			}, [measure, items.length]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				ref: list,
				role: "tablist",
				"aria-label": label,
				className: cx("dt-tabs", className),
				"data-more": more,
				onScroll: measure,
				style: { gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` },
				onKeyDown: (event) => walk(event, items.map((item) => item.value), value, onChange),
				children: items.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					role: "tab",
					id: item.id,
					"aria-controls": item.panelId,
					"aria-selected": item.value === value,
					tabIndex: item.value === value ? 0 : -1,
					className: "dt-tab",
					onClick: () => onChange(item.value),
					children: item.label
				}, item.value))
			});
		}
		function SegmentedControl({ options, value, onChange, label, disabled, className }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				role: "tablist",
				"aria-label": label,
				className: cx("dt-segmented", className),
				style: { gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` },
				onKeyDown: (event) => {
					if (!disabled) walk(event, options.map((option) => option.value), value, onChange);
				},
				children: options.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					role: "tab",
					"aria-selected": option.value === value,
					tabIndex: option.value === value ? 0 : -1,
					title: option.title,
					disabled,
					className: "dt-segment",
					onClick: () => {
						if (option.value !== value) onChange(option.value);
					},
					children: option.label
				}, option.value))
			});
		}
		function Input({ icon, className, ...rest }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: cx("dt-input", className),
				children: [icon !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dt-input-icon",
					children: icon
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", { ...rest })]
			});
		}
		function Switch({ checked, onChange, label, className }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				role: "switch",
				"aria-checked": checked,
				"aria-label": label,
				className: cx("dt-switch", className),
				onClick: () => onChange(!checked),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dt-switch-thumb" })
			});
		}
		function StateDot({ state, className }) {
			if (state === "ongoing") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				className: cx("dt-spinner", className),
				"data-state": "ongoing",
				width: 14,
				height: 14,
				viewBox: "0 0 24 24",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "12",
					r: "9.5"
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx: "12",
					cy: "12",
					r: "9.5"
				})] })
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: cx("dt-state-dot", className),
				"data-state": state,
				"aria-hidden": "true"
			});
		}
		function Dot({ state, label }) {
			const dot = /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StateDot, {
				className: "dt-dot",
				state
			});
			return label ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "dt-dot-wrap",
				title: label,
				role: "img",
				"aria-label": label,
				children: dot
			}) : dot;
		}
		function DisclosureRow({ icon, title, open, onToggle, collapsedContent, children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-disclosure",
				"data-open": open || void 0,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-disclosure-row",
					role: "button",
					tabIndex: 0,
					"aria-expanded": open,
					"data-disclosure-row": true,
					onClick: onToggle,
					onKeyDown: (event) => {
						if (event.key === "Enter" || event.key === " ") {
							event.preventDefault();
							onToggle();
						}
					},
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: "dt-disclosure-lead",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dt-disclosure-icon",
								children: icon
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dt-disclosure-chevron",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: open ? "chevron-up" : "chevron-down" })
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dt-disclosure-title",
							children: title
						}),
						!open && collapsedContent
					]
				}), open && children]
			});
		}
		const FOCUSABLE = "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex=\"-1\"])";
		function trapTab(event, dialog) {
			const items = [...dialog.querySelectorAll("*")].filter((element) => element.matches(FOCUSABLE));
			const first = items[0], last = items.at(-1), active = document.activeElement;
			const target = event.shiftKey ? last : first;
			if (!target || !dialog.contains(active) || active === dialog || active === (event.shiftKey ? first : last)) {
				event.preventDefault();
				target?.focus();
			}
		}
		/** Accessible modal dialog with focus trapping, Escape/backdrop dismissal, and focus restoration. */
		function Modal({ open, onClose, title, closeLabel, description, footer, className, children }) {
			const dialog = (0, react.useRef)(null);
			const close = (0, react.useRef)(onClose);
			close.current = onClose;
			(0, react.useEffect)(() => {
				if (!open) return;
				const opener = document.activeElement instanceof HTMLElement ? document.activeElement : void 0;
				dialog.current?.focus();
				const onKeyDown = (event) => {
					if (event.key === "Escape") close.current();
					else if (event.key === "Tab" && dialog.current) trapTab(event, dialog.current);
				};
				document.addEventListener("keydown", onKeyDown);
				return () => {
					document.removeEventListener("keydown", onKeyDown);
					opener?.focus();
				};
			}, [open]);
			if (!open) return null;
			return (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-modal-root",
				role: "presentation",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dt-modal-mask",
					"aria-hidden": "true",
					onClick: onClose
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					ref: dialog,
					className: cx("dt-modal", className),
					role: "dialog",
					"aria-modal": "true",
					"aria-label": title,
					tabIndex: -1,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dt-modal-header",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", { children: title }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dt-modal-close",
								"aria-label": closeLabel,
								onClick: onClose,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
									name: "close",
									size: 14
								})
							})]
						}),
						description && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dt-modal-description",
							children: description
						}),
						children !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-modal-body",
							children
						}),
						footer !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-modal-footer",
							children: footer
						})
					]
				})]
			}), document.body);
		}
		/** Portaled tooltip trigger supporting hover, keyboard focus, and touch toggle. */
		function InfoTip({ text, icon = "question", warn }) {
			const anchor = (0, react.useRef)(null);
			const bubble = (0, react.useRef)(null);
			const [open, setOpen] = (0, react.useState)(false);
			(0, react.useLayoutEffect)(() => {
				const target = anchor.current, element = bubble.current;
				if (!open || !target || !element) return;
				const margin = 12, gap = 8;
				const a = target.getBoundingClientRect(), b = element.getBoundingClientRect();
				const above = a.top - gap - b.height >= margin;
				element.style.left = `${Math.max(margin, Math.min(a.left + a.width / 2 - b.width / 2, window.innerWidth - margin - b.width))}px`;
				element.style.top = `${above ? a.top - gap - b.height : a.bottom + gap}px`;
				element.style.visibility = "visible";
			}, [open]);
			(0, react.useEffect)(() => {
				if (!open) return;
				const close = () => setOpen(false);
				window.addEventListener("scroll", close, true);
				window.addEventListener("resize", close);
				return () => {
					window.removeEventListener("scroll", close, true);
					window.removeEventListener("resize", close);
				};
			}, [open]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				ref: anchor,
				type: "button",
				className: warn ? "dt-info dt-info-warn" : "dt-info",
				"aria-label": text,
				onMouseEnter: () => setOpen(true),
				onMouseLeave: () => setOpen(false),
				onBlur: () => setOpen(false),
				onFocus: (event) => {
					if (event.currentTarget.matches(":focus-visible")) setOpen(true);
				},
				onKeyDown: (event) => {
					if (event.key === "Escape") setOpen(false);
				},
				onPointerUp: (event) => {
					if (event.pointerType === "touch") setOpen(!open);
				},
				onClick: (event) => {
					if (event.detail > 0 && event.nativeEvent.pointerType !== "touch") setOpen(false);
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
					name: icon,
					size: 14
				})
			}), open && (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				ref: bubble,
				role: "tooltip",
				className: "dt-tooltip",
				style: { visibility: "hidden" },
				children: text
			}), document.body)] });
		}
		//#endregion
		//#region src/admission.ts
		const ADMISSION_OPTIONS = {
			listedUnaddressed: ["inferred", "ignore"],
			unlistedAddressed: [
				"explicit",
				"inferred",
				"ignore"
			],
			unlistedUnaddressed: ["inferred", "ignore"]
		};
		/** Default admission rules (matching pre-table behavior): unaddressed messages from listed senders are inferred candidates; unlisted senders are ignored. */
		const ADMISSION_DEFAULTS = {
			listedUnaddressed: "inferred",
			unlistedAddressed: "ignore",
			unlistedUnaddressed: "ignore"
		};
		//#endregion
		//#region src/limits.ts
		/** Validation bounds shared between host schemas and management panel forms. */
		const LIMITS = {
			ruleName: 100,
			ruleInstruction: 2e3,
			evalTimeoutSeconds: {
				min: 30,
				max: 600
			},
			maxWorkers: {
				min: 1,
				max: 16
			},
			prepareCommand: 4e3,
			promptMaxChars: {
				min: 1e3,
				max: 1e6
			},
			admissionContextMaxPages: {
				min: 1,
				max: 100
			},
			admissionContextTimeoutMs: {
				min: 1,
				max: 9e4
			}
		};
		//#endregion
		//#region src/core/errors.ts
		/** User-facing error codes mapped to their category ('missing' or 'refused') and English message template. */
		const USER_ERRORS = {
			unknownTicket: ["missing", "Unknown ticket"],
			unknownProblem: ["missing", "Unavailable Eval not found"],
			unknownTrigger: ["missing", "Unknown trigger"],
			unknownAssignment: ["missing", "Unknown assignment"],
			unknownBlock: ["missing", "Unknown settings block: {block}"],
			unknownPromptRevision: ["missing", "Unknown prompt revision {revision}"],
			unknownPromptPart: ["refused", "Unknown built-in prompt part {part}"],
			ticketEnded: ["refused", "Ticket has ended"],
			assignmentEnded: ["refused", "Assignment has ended; a newer assignment owns this ticket"],
			evalFinished: ["refused", "Eval {eval} has finished or a later eval replaced it; decide the trigger's current eval"],
			notAdmissible: ["refused", "Trigger is not admissible: {reason}"],
			notExplicit: ["refused", "An accept through orchestrator_route is for explicit requests from allowed senders; assess proactive candidates with orchestrator_eval and orchestrator_eval_decide"],
			ticketStopped: ["refused", "A person stopped this ticket; new work needs an accept through orchestrator_route"],
			mandateRevoked: ["refused", "The current policy no longer holds this ticket's mandate; new work needs an accept through orchestrator_route"],
			notRetryable: ["refused", "Only an open ticket can be retried, and only when its worker last reported failed or blocked and no person has sent a message since, or when delivering an Input to its worker failed"],
			sourceThread: ["refused", "This is the thread the ticket started on; it stays subscribed"],
			followedThread: ["refused", "This thread is the ticket's own, such as its pull request's; it stays subscribed"],
			notFollowing: ["refused", "This ticket does not follow that thread"],
			questionWithResult: ["refused", "A question for a person cannot also be a ready result or an answer; report it separately"],
			askerWithoutQuestion: ["refused", "The message that raised a question needs the question it raised"],
			notAsker: ["refused", "A question must name the person's message that raised it, which reached this ticket"],
			notAnswerable: ["refused", "An answer must name the person's question it answers, which reached this ticket"],
			ackEnded: ["refused", "Ticket ended; do not acknowledge historical requests"],
			notReached: ["refused", "Trigger does not belong to this worker"],
			handedBack: ["refused", "This ticket handed that trigger back already"],
			handedBackHere: ["refused", "The worker of this ticket handed that trigger back as beyond it: accept it as new work, attach it to another ticket, or ignore it"],
			workerDecides: ["refused", "This message reached ticket {tickets} on its thread: its worker decides whether it belongs there and hands back what does not, which then arrives as a candidate. Only a stop goes through orchestrator_route, with kind stop"],
			ackNoChannel: ["refused", "Acknowledgement requires an assigned human source message"],
			ackNotPerson: ["refused", "Use the original human trigger, not a bot, CI or worker report"],
			notReady: ["refused", "Ticket is not ready for delivery. Keep progress internal and wait for a verified ready report; do not relabel progress as an answer or send it through another channel."],
			notAttention: ["refused", "Attention requires the ticket's current attention question in human_action. Routine unfinished work stays internal."],
			notQuestion: ["refused", "An answer must target the original human question, not a worker report or automated trigger"],
			noAnswer: ["refused", "No worker answer is ready for this human trigger. Wait for the worker's report, or request one with orchestrator_ticket_request_status, which acts only on a worker that reported waiting; ordinary progress cannot be relabelled as an answer."],
			noChannel: ["refused", "No reply channel for this ticket or trigger"],
			panelOnlyEnvironment: ["refused", "The execution environment (ticket directory, prepare command, blocked commands) can only be changed in the management panel"],
			panelOnlyAccounts: ["refused", "Source fields that setup reads, such as account CLIs, can only be changed in the management panel"],
			setupComplete: ["refused", "Setup is complete"],
			modelUnavailable: ["refused", "The {block} model is not available: {error}"],
			promptTooLong: ["refused", "Prompt configuration exceeds {limit} characters"],
			promptPlaceholders: ["refused", "The “{part}” template must keep {placeholders}, which the system fills in"],
			promptPartEmpty: ["refused", "The “{part}” part cannot be empty; reset it to follow its built-in text"],
			sourceNotInstalled: ["refused", "The {source} Source kind is not installed"],
			noLabels: ["refused", "This Source has no names to refresh"],
			nothingToSync: ["refused", "The {source} Source's part of the Policy has nothing to sync from, or the Source is off or waiting for setup"]
		};
		//#endregion
		//#region src/client/api.ts
		/** Same-origin client and polling hook for the orchestrator management API. */
		/**
		* Represents a failed management API request with a localized message and structured diagnostic details.
		* Thrown by API callers and inspected by UI views and draft state to distinguish validation issues, missing records,
		* and unreachable hosts (`details.unreachable` is set when `dsh-superagent` did not answer at all, such as during a restart,
		* in which case a 404 does not mean a record is missing).
		*/
		var ApiError = class extends Error {
			status;
			details;
			constructor(message, status, details = {}) {
				super(message);
				this.status = status;
				this.details = details;
			}
			get issues() {
				return this.details.issues ?? [];
			}
			/** True when the host confirmed the record does not exist, rather than being unreachable. */
			get missing() {
				return this.status === 404 && !this.details.unreachable;
			}
		};
		const isUserError = (code) => typeof code === "string" && Object.hasOwn(USER_ERRORS, code);
		/** Calls one management endpoint; the `x-orchestrator-request` header marks the request as originating from this page. */
		async function api(messages, path, method, body) {
			let response;
			const json = body === void 0 ? {} : {
				headers: { "content-type": "application/json" },
				body: JSON.stringify(body)
			};
			try {
				response = await fetch(`/orchestrator/api/${path}`, {
					method,
					...json,
					headers: {
						"x-orchestrator-request": "1",
						...json.headers
					}
				});
			} catch {
				throw new ApiError(messages.offline, 0, { unreachable: true });
			}
			const text = await response.text();
			let value;
			try {
				value = text ? JSON.parse(text) : {};
			} catch {
				value = void 0;
			}
			if (!response.ok) {
				const failure = value ?? {};
				const issues = Array.isArray(failure.issues) ? failure.issues : [];
				const user = isUserError(failure.code) ? {
					code: failure.code,
					values: failure.values ?? {}
				} : void 0;
				const { status } = response;
				throw new ApiError(failure.setup ? messages.setup(failure.setup) : user ? messages.user(user) : typeof failure.error === "string" ? failure.error : !text && status === 404 ? messages.notRunning : status >= 500 ? messages.serverError(status) : messages.requestFailed(status), status, {
					issues,
					...failure.setup ? { setup: failure.setup } : {},
					...user ? { user } : {},
					...text ? {} : { unreachable: true }
				});
			}
			return value;
		}
		const HIDDEN_FACTOR = 6;
		const same$1 = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
		/**
		* Poll an endpoint while mounted, backing off when the document is hidden.
		* Preserves the last successful value across dependency changes and errors, skips state updates when the response is unchanged,
		* and drops stale responses when `deps` or `intervalMs` changes start a new subscription.
		*/
		function usePoll(load, deps, intervalMs = 5e3) {
			const [state, setState] = (0, react.useState)({});
			const loader = (0, react.useRef)(load);
			loader.current = load;
			const refresh = (0, react.useRef)(async () => {});
			(0, react.useEffect)(() => {
				let active = true;
				let timer;
				let queue = Promise.resolve();
				const once = async () => {
					clearTimeout(timer);
					try {
						const value = await loader.current();
						if (active) setState((previous) => same$1(previous.data, value) ? previous.error ? { data: previous.data } : previous : { data: value });
					} catch (failure) {
						if (active) setState((previous) => ({
							...previous,
							error: failure instanceof Error ? failure : new Error(String(failure))
						}));
					} finally {
						if (active) timer = setTimeout(run, document.hidden ? intervalMs * HIDDEN_FACTOR : intervalMs);
					}
				};
				const run = () => queue = queue.then(once);
				const shown = () => {
					if (!document.hidden) run();
				};
				refresh.current = run;
				run();
				document.addEventListener("visibilitychange", shown);
				return () => {
					active = false;
					clearTimeout(timer);
					document.removeEventListener("visibilitychange", shown);
				};
			}, [...deps, intervalMs]);
			const reload = (0, react.useCallback)(() => refresh.current(), []);
			return {
				data: state.data,
				error: state.error,
				reload
			};
		}
		const DECISION_FILTERS = [
			"work",
			"stop",
			"ignore",
			"unavailable",
			"all"
		];
		const DECISION_KINDS = {
			work: "accept,reopen",
			stop: "stop",
			ignore: "ignore",
			unavailable: "unavailable",
			all: ""
		};
		/** Build a typed route caller that resolves localized error messages on each request. */
		function caller(messages) {
			return (route, ...[request]) => {
				const [method, pattern] = route.split(" ");
				const values = request ?? {};
				const path = pattern.replace(/:(\w+)/g, (_match, name) => encodeURIComponent(String(values[name])));
				const query = Object.entries(values.query ?? {}).filter(([, value]) => value !== void 0 && value !== "").map(([name, value]) => `${name}=${encodeURIComponent(String(value))}`).join("&");
				return api(messages(), query ? `${path}?${query}` : path, method, values.body);
			};
		}
		//#endregion
		//#region src/client/client.css?raw
		var client_default = "/* Panel layout and local UI controls styled with DSH `--dsw-alias-*` design tokens; one rule per line. */\r\n.dt-page { box-sizing: border-box; height: 100%; overflow: auto; scrollbar-gutter: stable; scroll-padding: 48px 0 72px; container-type: inline-size; padding: 28px clamp(24px, 4vw, 48px) 0; color: var(--dsw-alias-label-primary); }\r\n/* Deployment page rendered inside DSH Plugin Manager, which owns scrolling and padding. */\r\n.dt-embedded { container-type: inline-size; color: var(--dsw-alias-label-primary); }\r\n/* Disable sticky positioning inside DSH Plugin Manager, where the host container owns scrolling and bottom padding. */\r\n.dt-embedded .dt-savebar { position: static; }\r\n.dt-page > .dt-column { max-width: 960px; margin: 0 auto; padding-bottom: 48px; display: flex; flex-direction: column; gap: 24px; }\r\n.dt-head { position: relative; z-index: 3; display: flex; align-items: flex-start; justify-content: space-between; gap: 8px 16px; flex-wrap: wrap; }\r\n.dt-search { position: relative; width: 240px; max-width: 100%; }\r\n.dt-search-results { position: absolute; top: calc(100% + 6px); right: 0; width: min(560px, 90cqw); max-height: 60vh; overflow: auto; padding: 8px 16px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: 12px; background: var(--dsw-alias-bg-layer-2); box-shadow: var(--dsw-elevation-prominent); z-index: 5; display: flex; flex-direction: column; gap: 8px; }\r\n.dt-mark { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 25%, transparent); color: inherit; border-radius: 2px; }\r\n[data-platform='darwin'] .dt-page .dt-head { padding-top: var(--dsh-frame-top-clearance, 0px); }\r\n.dt-title { margin: 0; font-size: 15px; line-height: 22px; font-weight: 600; color: var(--dsw-alias-label-secondary); }\r\n.dt-toolbar { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end; }\r\n.dt-page .dt-tabs { overflow-x: auto; display: flex; gap: 20px; max-width: none; padding: 0; border-radius: 0; background: none; border-bottom: 0.5px solid var(--dsw-alias-border-l3); }\r\n.dt-segmented { width: 100%; max-width: 420px; box-sizing: border-box; display: inline-grid; gap: 2px; padding: 3px; border-radius: 9px; background: var(--dsw-alias-interactive-bg-hover); }\r\n.dt-form.dt-block { padding: 16px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: 16px; gap: 16px; }\r\n.dt-block-title { display: flex; align-items: center; gap: 4px; margin: 0; font-size: 16px; line-height: 24px; font-weight: 500; }\r\n.dt-section { display: flex; flex-direction: column; gap: 8px; min-width: 0; }\r\n.dt-section-title { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px; font-size: 13px; line-height: 20px; font-weight: 600; color: var(--dsw-alias-label-secondary); }\r\n.dt-section-name { white-space: nowrap; }\r\n.dt-count { font-size: 14px; color: var(--dsw-alias-label-caption); font-variant-numeric: tabular-nums; font-weight: 400; }\r\n.dt-hint { margin: 0; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-tertiary); }\r\n.dt-error { margin: 0; font-size: 13px; line-height: 20px; color: var(--dsw-alias-state-error-primary); }\r\n.dt-banner { margin: 0; padding: 8px 12px; border-radius: 10px; font-size: 13px; line-height: 20px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 10%, transparent); overflow-wrap: anywhere; }\r\n.dt-banner.dt-danger { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); }\r\n.dt-list { list-style: none; margin: 0 -8px; padding: 0; display: flex; flex-direction: column; gap: 2px; }\r\n.dt-row { position: relative; min-width: 0; border-radius: 12px; padding: 10px 8px; display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: flex-start; }\r\n.dt-row.dt-link:hover { background: var(--dsw-alias-interactive-bg-hover); }\r\n.dt-row-main { flex: 1 1 200px; min-width: 0; display: flex; flex-direction: column; gap: 4px; }\r\n.dt-disclosure-body .dt-row-main { flex-basis: 0; }\r\n.dt-row-title { display: flex; align-items: center; gap: 8px; min-width: 0; font-size: 14px; line-height: 20px; font-weight: 500; }\r\n.dt-open { max-width: 100%; padding: 0; border: 0; background: transparent; color: inherit; font: inherit; font-size: 14px; line-height: 20px; font-weight: 500; text-align: left; cursor: pointer; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r\n.dt-open::after { content: ''; position: absolute; inset: 0; border-radius: 12px; }\r\n.dt-open:focus-visible { outline: none; }\r\n.dt-open-wrap { white-space: normal; }\r\n.dt-open:focus-visible::after { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }\r\n.dt-row-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 10px; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-caption); overflow-wrap: anywhere; }\r\n.dt-row-quote { font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r\n.dt-clamp { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }\r\n/* Transparent block borders preserve vertical spacing when line clamping clips padding. */\r\n.dt-banner:is(.dt-clamp, .dt-clamp-8) { padding-block: 0; border-block: 8px solid transparent; }\r\n.dt-banner-label { font-weight: 500; }\r\n.dt-banner .dt-md { display: inline; }\r\n.dt-banner .dt-md > p:first-child { display: inline; }\r\n.dt-row-buttons { position: relative; z-index: 1; gap: 8px; margin-top: 4px; }\r\n.dt-row-actions { position: relative; z-index: 1; display: flex; align-items: center; gap: 4px; flex: none; margin-left: auto; font-size: 13px; line-height: 20px; }\r\n.dt-dot { flex: none; margin-top: 5px; }\r\n.dt-inline-link { position: relative; z-index: 1; color: var(--dsw-alias-link); text-decoration: none; }\r\n.dt-inline-link:hover { text-decoration: underline; }\r\n.dt-textlink { padding: 0; border: 0; background: none; font: inherit; color: var(--dsw-alias-link); cursor: pointer; text-align: left; }\r\n.dt-textlink:hover { text-decoration: underline; }\r\n.dt-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 13px; line-height: 20px; }\r\n.dt-kv { display: grid; grid-template-columns: max-content 1fr; gap: 6px 16px; margin: 0; font-size: 13px; line-height: 20px; }\r\n.dt-kv dt { color: var(--dsw-alias-label-tertiary); }\r\n.dt-kv dd { margin: 0; min-width: 0; overflow-wrap: anywhere; }\r\n.dt-timeline { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }\r\n.dt-event { padding: 12px 0; border-bottom: 0.5px solid var(--dsw-alias-border-l2); display: flex; flex-direction: column; gap: 6px; min-width: 0; }\r\n.dt-event:last-child { border-bottom: 0; }\r\n.dt-event.dt-highlight { background: var(--dsw-alias-interactive-bg-hover); border-radius: 8px; padding-inline: 8px; margin-inline: -8px; }\r\n.dt-event-text { margin: 0; font-size: 13px; line-height: 20px; white-space: pre-wrap; overflow-wrap: anywhere; }\r\n.dt-event-actor { font-weight: 500; color: var(--dsw-alias-label-secondary); }\r\n.dt-event-quiet .dt-event-text { color: var(--dsw-alias-label-tertiary); }\r\n.dt-flow { margin: 0; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }\r\n.dt-clamp-8 { display: -webkit-box; -webkit-line-clamp: 8; -webkit-box-orient: vertical; overflow: hidden; }\r\n.dt-more { align-self: flex-start; font-size: 12px; }\r\n.dt-reveal { opacity: 0; }\r\n.dt-event:hover .dt-reveal, .dt-reveal:focus-visible { opacity: 1; }\r\n@media (hover: none) {\r\n  .dt-reveal { opacity: 1; }\r\n}\r\n.dt-event-foot { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-tertiary); }\r\n.dt-filters { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }\r\n.dt-filters .dt-search { margin-left: auto; }\r\n.dt-form { display: flex; flex-direction: column; gap: 24px; }\r\n.dt-fieldset { display: flex; flex-direction: column; gap: inherit; min-width: 0; margin: 0; padding: 0; border: 0; }\r\n.dt-field { display: flex; flex-direction: column; gap: 6px; font-size: 13px; line-height: 20px; min-width: 0; }\r\n.dt-field small { color: var(--dsw-alias-label-caption); font-size: 12px; }\r\n.dt-textarea { box-sizing: border-box; width: 100%; min-width: 0; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: 10px; padding: 8px 12px; font: inherit; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-1, transparent); resize: vertical; }\r\n.dt-select { box-sizing: border-box; width: 100%; min-width: 0; height: 32px; border: 0.5px solid var(--dsw-alias-border-l4); border-radius: 8px; padding: 0 28px 0 8px; text-overflow: ellipsis; font: inherit; font-size: 14px; line-height: 22px; color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-1, transparent); }\r\n.dt-textarea:focus-visible, .dt-select:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }\r\n.dt-mono { font-family: var(--ds-font-family-code, Menlo, monospace); font-size: 12px; overflow-wrap: anywhere; }\r\n.dt-detail { margin-top: 2px; color: var(--dsw-alias-label-secondary); }\r\n.dt-savebar .dt-error { white-space: pre-line; }\r\n.dt-switch-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 36px; font-size: 13px; }\r\n.dt-subhead-actions { display: inline-flex; align-items: center; gap: 4px; }\r\n.dt-btn-busy .dt-btn-icon svg { animation: dt-spin 1s linear infinite; }\r\n.dt-subhead { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }\r\n.dt-rules, .dt-changes { list-style: none; margin: 0; padding: 0; }\r\n.dt-field-head { display: inline-flex; align-items: center; gap: 4px; color: var(--dsw-alias-label-secondary); }\r\n.dt-info { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; padding: 0; border: 0; background: none; color: var(--dsw-alias-label-caption); cursor: help; }\r\n.dt-info:hover, .dt-info:focus-visible { color: var(--dsw-alias-label-secondary); }\r\n.dt-info:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; border-radius: 50%; }\r\n.dt-tooltip { position: fixed; z-index: 1100; width: max-content; max-width: min(320px, calc(100vw - 24px)); padding: 3px 7px; border-radius: 8px; background: var(--dsw-alias-tooltip-bg); color: var(--dsw-static-neutral-bluish-00); font-size: 13px; line-height: 20px; overflow-wrap: break-word; pointer-events: none; animation: dt-tooltip-in 150ms ease-in-out; }\r\n@keyframes dt-tooltip-in { from { opacity: 0; } }\r\n.dt-rules { border-top: 0.5px solid var(--dsw-alias-border-l2); }\r\n.dt-rule { display: flex; align-items: flex-start; gap: 12px; padding: 6px 0; border-bottom: 0.5px solid var(--dsw-alias-border-l2); }\r\n.dt-rule > :first-child { flex: 1; min-width: 0; }\r\n.dt-rule-preview { flex: 1; min-width: 0; margin-left: 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; color: var(--dsw-alias-label-caption); }\r\n.dt-rule-switch { margin-top: 2px; flex: none; }\r\n.dt-rule-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--dsw-alias-label-caption); }\r\n.dt-rule-dot[data-enabled] { background: var(--dsw-alias-brand-primary); }\r\n.dt-rule-body { display: flex; flex-direction: column; gap: 12px; padding: 8px 0 8px 28px; }\r\n.dt-model { display: flex; flex-direction: column; gap: 6px; }\r\n.dt-grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }\r\n.dt-changes { display: flex; flex-direction: column; gap: 2px; font-size: 13px; line-height: 20px; }\r\n.dt-changes li::before { content: '· '; color: var(--dsw-alias-label-caption); }\r\n.dt-main { display: flex; flex-direction: column; gap: 24px; min-width: 0; }\r\n.dt-modal.dt-glossary-modal { width: min(680px, 100%); }\r\n.dt-nav-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; min-height: 32px; padding: 6px 10px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 13px; line-height: 20px; text-align: left; cursor: pointer; }\r\n.dt-nav-item:hover { background: var(--dsw-alias-interactive-bg-hover); }\r\n.dt-nav-item[aria-current='true'] { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); font-weight: 500; }\r\n.dt-nav-item:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }\r\n.dt-changed-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-brand-primary); flex: none; }\r\n.dt-add-skill { display: flex; flex-direction: column; gap: 6px; margin-top: 8px; padding-top: 8px; border-top: 0.5px solid var(--dsw-alias-border-l2); }\r\n.dt-prompt-main { display: flex; flex-direction: column; gap: 12px; min-width: 0; }\r\n.dt-editor { min-height: 360px; }\r\n.dt-inline-select { width: auto; }\r\n.dt-preview-part { display: flex; flex-direction: column; gap: 6px; padding: 2px 0 2px 12px; border-left: 2px solid var(--dsw-alias-border-l3); }\r\n.dt-preview-head { font-size: 13px; line-height: 20px; display: flex; align-items: baseline; gap: 8px; }\r\ndiv.dt-preview-head { color: var(--dsw-alias-label-secondary); }\r\n.dt-card { display: flex; flex-direction: column; gap: 12px; padding: 16px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: 16px; min-width: 0; }\r\n.dt-card-head { display: flex; align-items: center; gap: 12px; min-height: 28px; }\r\n.dt-card-head .dt-row-main { flex: 1 1 0; min-width: 64px; }\r\n.dt-card-title { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r\n.dt-row-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13px; font-weight: 500; }\r\n.dt-rows { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }\r\n.dt-rows-item { display: grid; grid-template-columns: repeat(var(--dt-columns), minmax(0, 1fr)) auto; gap: 8px; align-items: center; }\r\n.dt-filter-gap { flex: 1; }\r\n.dt-page-head { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }\r\n.dt-page-head > .dt-btn { margin-left: -10px; }\r\n.dt-page-title { display: flex; align-items: center; gap: 8px 16px; flex-wrap: wrap; width: 100%; }\r\n.dt-page-title h2 { margin: 0; flex: 1 1 auto; min-width: 0; font-size: 20px; line-height: 28px; font-weight: 500; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }\r\n.dt-status-line { margin-top: -16px; }\r\n.dt-plain-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; font-size: 13px; line-height: 20px; }\r\n.dt-details { display: flex; flex-direction: column; gap: 2px; border-top: 0.5px solid var(--dsw-alias-border-l2); padding-top: 8px; }\r\n.dt-danger-zone { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding-top: 16px; border-top: 0.5px solid var(--dsw-alias-border-l2); }\r\n.dt-danger-zone .dt-btn { color: var(--dsw-alias-state-error-primary); }\r\n.dt-md { display: flex; flex-direction: column; gap: 6px; font-size: 13px; line-height: 20px; overflow-wrap: anywhere; }\r\n.dt-md p, .dt-md ul, .dt-md ol { margin: 0; }\r\n.dt-md ul, .dt-md ol { padding-left: 20px; display: flex; flex-direction: column; gap: 2px; }\r\n.dt-md-heading { font-weight: 500; }\r\n.dt-code { font-family: var(--ds-font-family-code, Menlo, monospace); font-size: 12px; padding: 0 4px; border-radius: 4px; background: var(--dsw-alias-bg-module-platform); }\r\n.dt-dot-wrap { display: inline-flex; flex: none; }\r\n.dt-search-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }\r\n.dt-ellipsis { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 280px; }\r\n.dt-legend-title { margin: 16px 0 6px; font-size: 13px; color: var(--dsw-alias-label-tertiary); }\r\n.dt-legend { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: 13px; }\r\n.dt-legend li { display: flex; align-items: center; gap: 6px; }\r\n.dt-legend .dt-dot { margin-top: 0; }\r\n.dt-savebar { position: sticky; bottom: 0; z-index: 2; display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; padding: 12px 0; background: var(--dsw-alias-bg-base, var(--dsw-alias-bg-layer-1)); border-top: 0.5px solid var(--dsw-alias-border-l2); }\r\n.dt-savebar .dt-hint { margin-right: auto; }\r\n.dt-card > .dt-savebar, .dt-block > .dt-savebar { margin: 0 -16px -16px; padding: 12px 16px; border-radius: 0 0 16px 16px; }\r\n.dt-glossary { width: 100%; border-collapse: collapse; font-size: 13px; line-height: 20px; }\r\n.dt-glossary th, .dt-glossary td { text-align: left; padding: 6px 8px; border-bottom: 0.5px solid var(--dsw-alias-border-l2); vertical-align: top; }\r\n.dt-glossary th { color: var(--dsw-alias-label-tertiary); font-weight: 400; }\r\n.dt-glossary th.dt-glossary-group { color: var(--dsw-alias-label-secondary); font-weight: 600; padding-top: 14px; }\r\n.dt-glossary th:nth-child(-n+2), .dt-glossary td:nth-child(-n+2) { white-space: nowrap; }\r\n.dt-values { display: grid; grid-template-columns: max-content 1fr; gap: 6px 16px; margin: 16px 0 0; font-size: 13px; }\r\n.dt-values dt { color: var(--dsw-alias-label-tertiary); }\r\n.dt-values dd { margin: 0; }\r\n.dt-pre { margin: 0; padding: 12px; border-radius: 10px; background: var(--dsw-alias-bg-module-platform); font-family: var(--ds-font-family-code, Menlo, monospace); font-size: 12px; line-height: 18px; white-space: pre-wrap; overflow-wrap: anywhere; max-height: 480px; overflow: auto; }\r\n.dt-pre ins { background: color-mix(in srgb, var(--dsw-alias-state-success-primary, green) 18%, transparent); text-decoration: none; }\r\n.dt-pre del { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 18%, transparent); text-decoration: none; }\r\n.dt-prompt { display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 20px; align-items: start; }\r\n.dt-prompt-nav { display: flex; flex-direction: column; gap: 2px; }\r\n.dt-prompt-nav button { justify-content: flex-start; }\r\n.dt-disclosure-body { padding: 8px 0 8px 28px; display: flex; flex-direction: column; gap: 8px; }\r\n@container (max-width: 640px) {\r\n  .dt-tab { padding: 0 8px; font-size: 13px; }\r\n  .dt-segment { padding: 0 10px; }\r\n  .dt-head { align-items: center; }\r\n  .dt-search-results { right: auto; left: 0; width: 100%; }\r\n  .dt-page-title h2 { font-size: 17px; line-height: 24px; }\r\n  .dt-status-line { margin-top: -12px; }\r\n  .dt-page .dt-tabs { display: flex; flex-wrap: nowrap; scrollbar-width: thin; }\r\n  .dt-page .dt-tab { flex: none; }\r\n  .dt-page .dt-tabs[data-more='end'] { mask-image: linear-gradient(to right, #000 calc(100% - 40px), transparent); }\r\n  .dt-page .dt-tabs[data-more='start'] { mask-image: linear-gradient(to right, transparent, #000 40px); }\r\n  .dt-page .dt-tabs[data-more='both'] { mask-image: linear-gradient(to right, transparent, #000 40px, #000 calc(100% - 40px), transparent); }\r\n  .dt-kv { grid-template-columns: 1fr; gap: 2px; }\r\n  .dt-grid3, .dt-prompt { grid-template-columns: 1fr; }\r\n  .dt-search { width: 100%; }\r\n  .dt-filters .dt-search { margin-left: 0; }\r\n}\r\n/* Local UI primitive styles (see controls.tsx). */\r\n.dt-btn { display: inline-flex; align-items: center; justify-content: center; gap: 4px; border: none; border-radius: 18px; cursor: pointer; font: inherit; font-size: 14px; line-height: 22px; color: var(--dsw-alias-label-primary); background: transparent; padding: 0 14px; white-space: nowrap; }\r\n.dt-btn:disabled { cursor: not-allowed; opacity: 0.4; }\r\n.dt-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }\r\n.dt-btn-md { height: 36px; }\r\n.dt-btn-sm { height: 28px; font-size: 12px; line-height: 18px; padding: 0 10px; border-radius: 14px; }\r\n.dt-btn-primary { background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }\r\n.dt-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }\r\n.dt-btn-ghost:hover:not(:disabled), .dt-btn-outline:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }\r\n.dt-btn-ghost:active:not(:disabled) { background: var(--dsw-alias-interactive-bg-active); }\r\n.dt-btn-outline { border: 0.5px solid var(--dsw-alias-border-l3); }\r\n.dt-btn-icon { display: inline-flex; width: 16px; height: 16px; align-items: center; justify-content: center; }\r\n.dt-tag { display: inline-flex; align-items: center; border-radius: 999px; padding: 1px 8px; font-size: 11px; line-height: 17px; font-weight: 500; white-space: nowrap; }\r\n.dt-tag[data-tone='outline'] { border: 0.5px solid var(--dsw-alias-border-l4); color: var(--dsw-alias-label-tertiary); }\r\n.dt-tag[data-tone='neutral'] { background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-secondary); }\r\n.dt-tag[data-tone='quiet'] { color: var(--dsw-alias-label-tertiary); }\r\n.dt-tag[data-tone='success'] { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent); color: var(--dsw-alias-state-success-primary); }\r\n.dt-tag[data-tone='info'] { background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 10%, transparent); color: var(--dsw-alias-state-business-primary); }\r\n.dt-tag[data-tone='warning'] { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 12%, transparent); color: var(--dsw-alias-state-warn-primary); }\r\n.dt-tag[data-tone='danger'] { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); color: var(--dsw-alias-state-error-primary); }\r\n.dt-pill { display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 8px; border: none; border-radius: 12px; font: inherit; font-size: 12px; line-height: 18px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); cursor: pointer; }\r\n.dt-pill:hover { background: var(--dsw-alias-interactive-bg-hover); }\r\n.dt-pill-active, .dt-pill-active:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-button-ghost-active-fill); box-shadow: inset 0 0 0 1px var(--dsw-alias-button-ghost-active-border); }\r\n.dt-tabs { display: grid; padding: 4px; border-radius: 12px; background: var(--dsw-alias-bg-module-platform); }\r\n.dt-tab { box-sizing: border-box; height: 34px; padding: 0 12px; border: 0.5px solid transparent; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 14px; line-height: 20px; white-space: nowrap; cursor: pointer; transition: color 180ms ease, background 180ms ease; }\r\n.dt-tab:hover { color: var(--dsw-alias-label-primary); }\r\n.dt-tab[aria-selected='true'] { color: var(--dsw-alias-label-primary); font-weight: 600; background: var(--dsw-alias-bg-layer-3); border-color: var(--dsw-alias-border-l3); }\r\n.dt-tab:focus-visible { outline: none; text-decoration: underline; text-underline-offset: 4px; }\r\n.dt-segment { height: 28px; padding: 0 16px; border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 13px; line-height: 20px; font-weight: 500; white-space: nowrap; cursor: pointer; transition: color 120ms ease, background 160ms ease; }\r\n.dt-segment:hover:not(:disabled), .dt-segment[aria-selected='true'] { color: var(--dsw-alias-label-primary); }\r\n.dt-segment[aria-selected='true'] { background: var(--dsw-alias-bg-layer-1); box-shadow: var(--dsw-elevation-soft); }\r\n.dt-segment:disabled { cursor: default; opacity: 0.4; }\r\n.dt-segment:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: -2px; }\r\n.dt-input { box-sizing: border-box; display: inline-flex; align-items: center; gap: 6px; height: 32px; min-width: 0; padding: 0 8px; border: 0.5px solid var(--dsw-alias-border-l4); border-radius: 8px; background: var(--dsw-alias-bg-layer-1); }\r\n.dt-input:focus-within { border-color: var(--dsw-alias-brand-primary); }\r\n.dt-input-icon { display: inline-flex; width: 16px; height: 16px; align-items: center; justify-content: center; color: var(--dsw-alias-label-tertiary); }\r\n.dt-input input { flex: 1; min-width: 0; border: none; outline: none; background: transparent; font: inherit; font-size: 14px; line-height: 22px; color: var(--dsw-alias-label-primary); }\r\n.dt-input input::placeholder { color: var(--dsw-alias-label-dimmed); }\r\n.dt-input input::-webkit-search-cancel-button { -webkit-appearance: none; appearance: none; }\r\n.dt-field .dt-input, .dt-search .dt-input, .dt-add-skill .dt-input { display: flex; width: 100%; }\r\n.dt-switch { box-sizing: border-box; flex: 0 0 auto; width: 36px; height: 20px; padding: 2px; border: 0; border-radius: 10px; background: var(--dsw-alias-border-l3); cursor: pointer; }\r\n.dt-switch[aria-checked='true'] { background: var(--dsw-alias-brand-primary); }\r\n.dt-switch:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }\r\n.dt-switch-thumb { display: block; width: 16px; height: 16px; border-radius: 50%; background: var(--dsw-alias-label-primary-foreground); transition: transform 120ms ease; }\r\n.dt-switch[aria-checked='true'] .dt-switch-thumb { transform: translateX(16px); }\r\n.dt-state-dot { position: relative; display: inline-block; flex: none; width: 10px; height: 10px; color: var(--dsw-alias-state-idle-primary); }\r\n.dt-state-dot::after { content: ''; position: absolute; inset: 20%; border-radius: 50%; background: currentColor; }\r\n.dt-state-dot[data-state='done'] { color: var(--dsw-alias-state-success-primary); }\r\n.dt-state-dot[data-state='warning'] { color: var(--dsw-alias-state-warn-primary); }\r\n.dt-state-dot[data-state='error'] { color: var(--dsw-alias-state-error-primary); }\r\n.dt-spinner { flex: none; color: var(--dsw-alias-label-tertiary); }\r\n.dt-spinner g { transform-origin: center; animation: dt-spin 1.5s linear infinite; }\r\n.dt-spinner circle { fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }\r\n.dt-spinner circle:first-child { opacity: 0.25; }\r\n.dt-spinner circle:last-child { stroke-dasharray: 18 150; }\r\n@keyframes dt-spin { to { transform: rotate(360deg); } }\r\n.dt-disclosure-row { display: flex; align-items: center; gap: 4px; min-height: 28px; min-width: 0; border-radius: 8px; cursor: pointer; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }\r\n.dt-disclosure-row:hover { color: var(--dsw-alias-label-primary); }\r\n.dt-disclosure-row:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }\r\n.dt-disclosure-lead { position: relative; display: inline-flex; flex: none; width: 24px; height: 24px; align-items: center; justify-content: center; }\r\n.dt-disclosure-icon { display: inline-flex; align-items: center; justify-content: center; }\r\n.dt-disclosure-chevron { position: absolute; inset: 0; display: none; align-items: center; justify-content: center; }\r\n.dt-disclosure-row:hover .dt-disclosure-icon, .dt-disclosure[data-open] .dt-disclosure-icon { visibility: hidden; }\r\n.dt-disclosure-row:hover .dt-disclosure-chevron, .dt-disclosure[data-open] .dt-disclosure-chevron { display: inline-flex; }\r\n.dt-disclosure-title { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r\n.dt-modal-root { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; padding: max(24px, var(--dsh-frame-top-clearance, 24px)) 24px; }\r\n.dt-modal-mask { position: absolute; inset: 0; background: var(--dsw-alias-bg-mask-1); backdrop-filter: var(--dsw-mask-blur); }\r\n.dt-modal { position: relative; z-index: 1; display: flex; flex-direction: column; gap: 20px; width: min(380px, 100%); max-height: 100%; padding: 0 0 24px; overflow: hidden; border-radius: 24px; background: var(--dsw-alias-bg-layer-2); box-shadow: var(--dsw-elevation-prominent); color: var(--dsw-alias-label-primary); outline: none; }\r\n.dt-modal-header { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 22px 14px 0 24px; }\r\n.dt-modal-header h2 { margin: 0; font-size: 16px; line-height: 24px; font-weight: 500; }\r\n.dt-modal-close { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: none; border-radius: 8px; background: transparent; cursor: pointer; color: var(--dsw-alias-label-secondary); }\r\n.dt-modal-close:hover { background: var(--dsw-alias-interactive-bg-hover); }\r\n.dt-modal-description { margin: -8px 0 0; padding: 0 24px; font-size: 14px; line-height: 22px; }\r\n.dt-modal-body { min-width: 0; min-height: 0; overflow: auto; padding: 0 24px; }\r\n.dt-modal-footer { display: flex; align-items: center; justify-content: flex-end; gap: 8px; padding: 0 24px; }\r\n.dt-toast { position: fixed; top: 40px; left: 50%; z-index: 1100; pointer-events: none; width: max-content; max-width: min(640px, calc(100vw - 48px)); padding: 12px 16px; border-radius: 14px; background: var(--dsw-alias-toast-bg); color: var(--dsw-static-neutral-bluish-00); font-size: 14px; line-height: 22px; box-shadow: var(--dsw-shadow-lv3); transform: translateX(-50%); animation: dt-toast-in 160ms ease-out, dt-toast-fade 1000ms ease var(--dt-toast-hold, 3000ms) forwards; }\r\n@keyframes dt-toast-in { from { opacity: 0; transform: translate(-50%, -6px); } to { opacity: 1; transform: translate(-50%, 0); } }\r\n@keyframes dt-toast-fade { to { opacity: 0; visibility: hidden; } }\r\n@media (prefers-reduced-motion: reduce) {\r\n  .dt-tab, .dt-segment, .dt-switch-thumb, .dt-spinner g, .dt-btn-busy .dt-btn-icon svg, .dt-tooltip { transition: none; animation: none; }\r\n  .dt-toast { animation: dt-toast-fade 1000ms ease var(--dt-toast-hold, 3000ms) forwards; }\r\n}\r\n.dt-page .dt-tab { height: 34px; padding: 0 2px; border: 0; border-radius: 0; color: var(--dsw-alias-label-tertiary); font-size: 14px; }\r\n.dt-page .dt-tab[aria-selected='true'] { background: none; color: var(--dsw-alias-label-primary); font-weight: 500; box-shadow: inset 0 -1.5px 0 var(--dsw-alias-label-primary); }\r\n.dt-status-head { display: flex; align-items: center; gap: 8px; }\r\n.dt-status-title { margin: 0; flex: 1; display: flex; align-items: center; gap: 4px; font-size: 15px; line-height: 22px; font-weight: 600; }\r\n.dt-status-text { margin-left: auto; flex: none; font-size: 12px; font-weight: 400; color: var(--dsw-alias-label-secondary); }\r\n.dt-status-line .dt-status-text { margin-left: 0; }\r\n.dt-status-text[data-state='warning'] { color: var(--dsw-alias-state-warn-primary); }\r\n.dt-status-text[data-state='error'] { color: var(--dsw-alias-state-error-primary); }\r\n.dt-row-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; }\r\n.dt-lv { white-space: nowrap; }\r\n.dt-lv-label { color: var(--dsw-alias-label-caption); }\r\n.dt-lv-value { color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }\r\n.dt-chip { display: inline-flex; flex-wrap: wrap; max-width: 100%; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: 6px; overflow: hidden; font-size: 11px; line-height: 18px; color: var(--dsw-alias-label-secondary); }\r\n.dt-chip-source { padding: 0 6px; color: var(--dsw-alias-label-tertiary); background: var(--dsw-alias-bg-module-platform); }\r\n.dt-chip-fact { padding: 0 6px; border-left: 0.5px solid var(--dsw-alias-border-l3); white-space: nowrap; }\r\n.dt-chip-label { margin-right: 4px; color: var(--dsw-alias-label-caption); }\r\n.dt-chip-link { position: relative; z-index: 1; text-decoration: none; cursor: pointer; transition: border-color 120ms ease; }\r\n.dt-chip-link:hover { border-color: var(--dsw-alias-brand-primary); }\r\n.dt-chip-link:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }\r\n.dt-chip-open { display: inline-flex; align-items: center; padding: 0 5px; border-left: 0.5px solid var(--dsw-alias-border-l3); color: var(--dsw-alias-brand-primary); }\r\n.dt-chip-problem, .dt-chip-problem .dt-chip-label { color: var(--dsw-alias-state-error-primary); }\r\n.dt-cards { gap: 8px; }\r\n.dt-att .dt-inline-link { font-size: 13px; font-weight: 500; }\r\n.dt-list > .dt-att { margin: 2px 8px; }\r\n.dt-att { padding: 10px 12px 10px 16px; border: 0; border-radius: 0; border-bottom: 0.5px solid var(--dsw-alias-border-l3); }\r\n.dt-att::before { content: ''; position: absolute; left: 6px; top: 10px; bottom: 10px; width: 2px; border-radius: 1px; background: var(--dsw-alias-state-warn-primary); opacity: 0.7; }\r\n.dt-att-error::before { background: var(--dsw-alias-state-error-primary); }\r\n.dt-att-what { font-size: 12px; line-height: 18px; font-weight: 500; color: var(--dsw-alias-state-warn-primary); }\r\n.dt-att-error .dt-att-what, .dt-att-error .dt-att-what .dt-open { color: var(--dsw-alias-state-error-primary); }\r\n.dt-stats { display: flex; flex-wrap: wrap; gap: 6px 20px; }\r\n.dt-stat { display: inline-flex; align-items: baseline; gap: 6px; font-size: 12px; color: var(--dsw-alias-label-caption); }\r\n.dt-stat-value { font-size: 14px; font-weight: 500; color: var(--dsw-alias-label-primary); font-variant-numeric: tabular-nums; }\r\n.dt-more-link { font-size: 12px; font-weight: 400; }\r\n.dt-settings { display: grid; grid-template-columns: 140px minmax(0, 1fr); gap: 24px; align-items: start; }\r\n.dt-settings-nav { position: sticky; top: 0; display: flex; flex-direction: column; gap: 2px; }\r\n.dt-settings-link { padding: 6px 10px; border: 0; border-radius: 8px; background: none; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 14px; text-align: left; cursor: pointer; }\r\n.dt-settings-link:hover { color: var(--dsw-alias-label-primary); }\r\n.dt-settings-link[aria-current='page'] { background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-primary); font-weight: 500; }\r\n.dt-settings-link[data-stage] + .dt-settings-link:not([data-stage]) { margin-top: 10px; }\r\n.dt-settings-body { display: flex; flex-direction: column; gap: 16px; min-width: 0; }\r\n.dt-settings-title { margin: 0; font-size: 15px; line-height: 22px; font-weight: 600; }\r\n.dt-subtabs { display: flex; gap: 16px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); }\r\n.dt-subtab { padding: 0 0 6px; border: 0; background: none; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 13px; cursor: pointer; }\r\n.dt-subtab[aria-selected='true'] { color: var(--dsw-alias-label-primary); font-weight: 500; box-shadow: inset 0 -1.5px 0 var(--dsw-alias-label-primary); }\r\n.dt-part { display: flex; flex-direction: column; gap: 12px; }\r\n.dt-rows-summary { text-align: left; color: var(--dsw-alias-label-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 100%; }\r\n.dt-table { width: 100%; border-collapse: collapse; font-size: 12px; line-height: 18px; }\r\n.dt-table th { text-align: left; font-weight: 400; color: var(--dsw-alias-label-caption); padding: 2px 8px 2px 0; }\r\n.dt-table td { padding: 4px 8px 4px 0; border-top: 0.5px solid var(--dsw-alias-border-l3); vertical-align: top; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }\r\n@container (max-width: 640px) {\r\n  .dt-settings { grid-template-columns: 1fr; gap: 12px; }\r\n  .dt-settings-nav { position: static; flex-direction: row; flex-wrap: wrap; }\r\n  .dt-settings-link[data-stage] + .dt-settings-link:not([data-stage]) { margin-top: 0; }\r\n  .dt-page .dt-tabs { gap: 14px; }\r\n}\r\n.dt-list > .dt-ticket { display: grid; grid-template-columns: 112px minmax(0, 1fr); column-gap: 12px; align-items: start; margin: 0; padding: 12px 8px 12px 18px; border-radius: 0; border-bottom: 0.5px solid var(--dsw-alias-border-l3); }\r\n.dt-list > .dt-ticket[data-state]::before { content: ''; position: absolute; left: 6px; top: 12px; bottom: 12px; width: 2px; border-radius: 1px; background: var(--dsw-alias-state-warn-primary); opacity: 0.7; }\r\n.dt-list > .dt-ticket[data-state='error']::before { background: var(--dsw-alias-state-error-primary); }\r\n.dt-ticket-stage { align-self: stretch; padding-top: 1px; border-right: 0.5px solid var(--dsw-alias-border-l3); }\r\n.dt-ticket-body { display: flex; flex-direction: column; gap: 4px; min-width: 0; }\r\n.dt-ticket-body .dt-row-title .dt-open { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r\n.dt-ticket-meta { flex-wrap: nowrap; overflow: hidden; white-space: nowrap; }\r\n.dt-ticket-meta .dt-chip { flex: none; }\r\n.dt-ticket-note { min-width: 0; overflow: hidden; text-overflow: ellipsis; color: var(--dsw-alias-label-primary); }\r\n.dt-ticket-note-error { color: var(--dsw-alias-state-error-primary); }\r\n.dt-ticket-actions { position: relative; z-index: 1; display: flex; flex-wrap: wrap; gap: 8px; min-height: 30px; margin-top: 2px; }\r\n/* Pass pointer events through action containers to the row link, keeping only child controls interactive. */\r\n.dt-ticket-actions, .dt-row-buttons, .dt-row-actions { pointer-events: none; }\r\n.dt-ticket-actions > *, .dt-row-buttons > *, .dt-row-actions > * { pointer-events: auto; }\r\n.dt-line { min-height: 20px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\r\n.dt-row-meta.dt-line { flex-wrap: nowrap; }\r\n.dt-line-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\r\n.dt-error-text { color: var(--dsw-alias-state-error-primary); }\r\n.dt-stage { display: inline-flex; align-items: flex-start; gap: 5px; font-size: 12px; line-height: 18px; font-weight: 500; color: var(--dsw-alias-label-secondary); }\r\n.dt-stage svg { flex: none; margin-top: 2px; }\r\n.dt-stage[data-state='warning'] { color: var(--dsw-alias-state-warn-primary); }\r\n.dt-stage[data-state='error'] { color: var(--dsw-alias-state-error-primary); }\r\n.dt-stage[data-state='ongoing'] { color: var(--dsw-alias-state-business-primary); }\r\n.dt-icon-link { display: inline-flex; align-items: center; gap: 4px; }\r\na.dt-btn, a.dt-btn:hover { text-decoration: none; }\r\n.dt-section-icon { display: inline-flex; align-self: center; color: var(--dsw-alias-label-tertiary); }\r\n.dt-trigger-link { display: flex; flex-direction: column; gap: 2px; width: 100%; margin: -4px 0 -4px -8px; padding: 4px 8px; border: 0; border-radius: 8px; background: none; font: inherit; color: inherit; text-align: left; cursor: pointer; }\r\n.dt-trigger-link:hover { background: var(--dsw-alias-interactive-bg-hover); }\r\n.dt-trigger-link:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }\r\n.dt-trigger-text { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }\r\n.dt-kv-stack { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\r\n.dt-banner-actions { margin-top: 6px; }\r\n@container (max-width: 640px) {\r\n  .dt-list > .dt-ticket { grid-template-columns: 1fr; row-gap: 4px; }\r\n  .dt-ticket-stage { border-right: 0; }\r\n}\r\n.dt-nav-group { margin: 10px 10px 2px; font-size: 12px; font-weight: 600; color: var(--dsw-alias-label-secondary); }\r\n.dt-nav-group:first-child { margin-top: 0; }\r\n.dt-prompt-nav .dt-nav-item { flex-direction: column; align-items: flex-start; gap: 2px; text-align: left; }\r\n.dt-nav-item > span { display: inline-flex; align-items: center; gap: 6px; }\r\n.dt-nav-item small { font-size: 12px; line-height: 18px; font-weight: 400; color: var(--dsw-alias-label-caption); }\r\n.dt-preview-part[data-editable] { border-left-color: var(--dsw-alias-brand-primary); }\r\n.dt-preview-head b { font-weight: 500; }\r\n.dt-preview-head > span { font-size: 12px; color: var(--dsw-alias-label-caption); }\r\n.dt-changed-tag { margin-left: 6px; padding: 0 5px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: 4px; font-size: 11px; line-height: 16px; font-weight: 400; color: var(--dsw-alias-label-secondary); }\r\n.dt-updated-tag { border-color: var(--dsw-alias-state-warn-primary); color: var(--dsw-alias-state-warn-primary); }\r\n.dt-default-updated { display: flex; flex-direction: column; gap: 6px; padding: 2px 0 2px 12px; border-left: 2px solid var(--dsw-alias-state-warn-primary); }\r\n.dt-diff-fold { color: var(--dsw-alias-label-caption); font-style: italic; }\r\n.dt-compare { margin-left: auto; }\r\n.dt-admission th { white-space: nowrap; }\r\n.dt-admission thead tr:first-child th:not(:first-child) { color: var(--dsw-alias-label-secondary); font-weight: 500; }\r\n.dt-admission td { vertical-align: middle; }\r\n.dt-admission-scope { color: var(--dsw-alias-label-primary); font-size: 13px; }\r\n.dt-admission-scope small { display: block; font-size: 11px; color: var(--dsw-alias-label-caption); }\r\n.dt-admission-na { color: var(--dsw-alias-label-caption); }\r\n.dt-admission-cell { display: flex; align-items: center; gap: 4px; }\r\n.dt-admission-cell .dt-select { flex: 1; min-width: 0; }\r\n.dt-admission-slot { display: inline-flex; flex: none; width: 16px; }\r\n.dt-info-warn { color: var(--dsw-alias-state-warn-primary); }\r\n.dt-field-segmented { max-width: 240px; }\r\n";
		//#endregion
		//#region src/core/reasons.ts
		/**
		* Structured reason codes and templates for decisions, filtered triggers, and ended assignments.
		* Policy gates and source scopes may also emit their own literal reason codes.
		*/
		const REASONS = {
			said: "{text}",
			timeout: "Assessment timed out",
			policyChanged: "Policy changed during assessment",
			noAdmissible: "No admissible trigger",
			startedTicket: "Already started ticket {ticket}",
			acceptedBefore: "Trigger {trigger} was accepted before",
			routed: "Routed to ticket {ticket}",
			explicitRouted: "Explicit request from an allowed sender routed by the orchestrator",
			humanStop: "Human asked to stop",
			legacyImport: "Imported from the pre-domain-model task record",
			forwarded: "Forwarded to the worker of the Ticket already on this Thread",
			senderNotMember: "The sender is not on the Source's list",
			retried: "Retried by a person",
			hostRestarted: "dsh-superagent restarted",
			stopUnknown: "Stop target is unknown or already ended",
			stopNotExplicit: "A stop needs an explicit request from a sender on the list",
			directionUnsettled: "Implementation intent or target direction is not established, or a product/design decision is still required",
			noRuleMatched: "No enabled admission rule matched",
			ignoredFromCard: "Ignored from its card, without a rule assessment",
			observed: "Observe mode: would accept ({text})"
		};
		/** Formats reasons in English (prefixed by `triggerId` when present) for agent consumption. */
		function reasonText(reasons) {
			return [reasons ?? []].flat().map((reason) => {
				const text = (REASONS[reason.code] ?? reason.code).replace(/\{(\w+)\}/g, (match, name) => reason.values?.[name] ?? match);
				return reason.triggerId ? `${reason.triggerId}: ${text}` : text;
			}).join("; ");
		}
		//#endregion
		//#region src/client/text.ts
		const errorText = (failure) => failure instanceof Error ? failure.message : String(failure);
		const localized = (t, text) => typeof text === "string" ? text : text ? text[t("lang") === "en" ? "en" : "zh"] : "";
		const actorName = (t, actor) => actor?.name ? localized(t, actor.name) : t("automatedNotice");
		function valueLabel(t, group, key) {
			if (!key) return "";
			const name = `${group}.${key}`;
			const text = t(name);
			return text === name ? key : text;
		}
		/** Format one or more structured or raw reasons in the active UI language, truncating multi-line host errors to their first line. */
		function reasonLabel(t, reason) {
			if (typeof reason === "string") return reason ? label(t, { code: reason }) : "";
			return [reason ?? []].flat().map((item) => label(t, item)).filter(Boolean).join("；");
		}
		function label(t, reason) {
			const key = `reason.${reason.code}`;
			const text = reason.code === "said" ? reason.values?.text ?? "" : t(key, reason.values);
			if (reason.code !== "said" && text !== key) return text;
			const written = reason.code === "said" ? text : reasonText({
				...reason,
				triggerId: void 0
			});
			if (/^\w*Error\b/.test(written)) {
				const first = written.split("\n")[0];
				return first.length > 140 ? `${first.slice(0, 140)}…` : first;
			}
			return written;
		}
		const setupText = (t, problem) => t(`setup.${problem.code}`, problem.values);
		const healthText = (t, health) => health.code ? t(`healthCode.${health.code}`, health.values) : health.detail;
		/** Replaces Feishu and GitHub content placeholders (images, cards, media, forwards, unresolved mentions) with localized labels. */
		function readableMarkers(t, text) {
			return text.replace(/!\[[^\]]*\]\([^)]*\)|\[Image: [^\]]*\]|\[image\]/g, t("imageMarker")).replace(/\[Chat card: [^\]]*\]/g, t("cardMarker")).replace(/\[Media: [^\]]*\]/g, t("mediaMarker")).replace(/\[Merged forward\]/g, t("forwardMarker")).replace(/@_user_\d+/g, t("unknownMention"));
		}
		const timeLocale = (lang) => lang === "en" ? "en" : "zh-CN";
		function when(value, lang) {
			if (!value) return "";
			const date = new Date(value);
			if (Number.isNaN(date.getTime())) return value;
			const seconds = Math.round((date.getTime() - Date.now()) / 1e3);
			if (Math.abs(seconds) < 86400) {
				const relative = new Intl.RelativeTimeFormat(timeLocale(lang), { numeric: "auto" });
				if (Math.abs(seconds) < 60) return relative.format(0, "second");
				if (Math.abs(seconds) < 3600) return relative.format(Math.round(seconds / 60), "minute");
				return relative.format(Math.round(seconds / 3600), "hour");
			}
			const year = date.getFullYear() === (/* @__PURE__ */ new Date()).getFullYear() ? {} : { year: "numeric" };
			return date.toLocaleString(timeLocale(lang), {
				...year,
				month: "short",
				day: "numeric",
				hour: "2-digit",
				minute: "2-digit"
			});
		}
		function fullTime(value, lang) {
			const date = new Date(value ?? "");
			return Number.isNaN(date.getTime()) ? "" : date.toLocaleString(timeLocale(lang));
		}
		//#endregion
		//#region src/client/provider.tsx
		/** Shared panel React contexts, state polling, restart detection, and action runner hook. */
		const Panel = (0, react.createContext)(void 0);
		const PanelState = (0, react.createContext)(void 0);
		function usePanel() {
			const value = (0, react.useContext)(Panel);
			if (!value) throw new Error("dsh-superagent page rendered outside its panel");
			return value;
		}
		function usePanelData() {
			const value = (0, react.useContext)(PanelState);
			if (!value) throw new Error("dsh-superagent page rendered outside its panel");
			return value;
		}
		/** Wrap an async action with re-entrancy protection, busy state, optional reload, and error toast reporting. */
		function useAction(action, { reload } = {}) {
			const { notify } = usePanel();
			const [busy, setBusy] = (0, react.useState)(false);
			const running = (0, react.useRef)(false);
			const run = async (...args) => {
				if (running.current) return false;
				running.current = true;
				setBusy(true);
				try {
					await action(...args);
					await reload?.();
					return true;
				} catch (failure) {
					notify(errorText(failure));
					return false;
				} finally {
					running.current = false;
					setBusy(false);
				}
			};
			return {
				run,
				busy
			};
		}
		const messages = (t) => ({
			offline: t("offline"),
			notRunning: t("hostNotRunning"),
			serverError: (status) => t("serverError", { status }),
			requestFailed: (status) => t("requestFailed", { status }),
			setup: (problem) => problem.values.output ? `${setupText(t, problem)}\n${problem.values.output}` : setupText(t, problem),
			user: ({ code, values }) => t(`userError.${code}`, values.part ? {
				...values,
				part: valueLabel(t, "promptPart", values.part)
			} : values)
		});
		function Toast({ text, onDone, holdMs = 3e3 }) {
			const done = (0, react.useRef)(onDone);
			done.current = onDone;
			(0, react.useEffect)(() => {
				const timer = setTimeout(() => done.current(), holdMs + 1e3);
				return () => clearTimeout(timer);
			}, [holdMs]);
			return (0, react_dom.createPortal)(/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dt-toast",
				role: "status",
				style: { ["--dt-toast-hold"]: `${holdMs}ms` },
				children: text
			}), document.body);
		}
		const stay = () => {};
		const noSession = async () => {};
		function PanelProvider({ t, interval = 5e3, openSession = noSession, navigate = stay, back = stay, backLabel = "", children }) {
			const copy = (0, react.useRef)(t);
			copy.current = t;
			const call = (0, react.useMemo)(() => caller(() => messages(copy.current)), []);
			const [toast, setToast] = (0, react.useState)();
			const notify = (0, react.useCallback)((text) => setToast({
				text,
				id: Date.now()
			}), []);
			const [restarting, setRestarting] = (0, react.useState)();
			const [restarts, setRestarts] = (0, react.useState)(0);
			const restart = (0, react.useCallback)(() => setRestarting({ down: false }), []);
			const { data: state, error, reload } = usePoll(() => call("GET state"), [call], restarting ? 1e3 : interval);
			if (restarting && !!error !== restarting.down) {
				setRestarting(error ? { down: true } : void 0);
				if (!error) setRestarts(restarts + 1);
			}
			(0, react.useEffect)(() => {
				if (!restarting) return;
				const timer = setTimeout(() => setRestarting(void 0), 3e4);
				return () => clearTimeout(timer);
			}, [restarting]);
			const context = (0, react.useMemo)(() => ({
				t,
				call,
				navigate,
				back,
				backLabel,
				openSession,
				notify,
				restart
			}), [
				t,
				call,
				navigate,
				back,
				backLabel,
				openSession,
				notify,
				restart
			]);
			const data = (0, react.useMemo)(() => ({
				state,
				error,
				reload,
				setup: state?.setup,
				running: state?.load.running ?? 0,
				restarts
			}), [
				state,
				error,
				reload,
				restarts
			]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Panel.Provider, {
				value: context,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(PanelState.Provider, {
					value: data,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: client_default }),
						children,
						toast && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Toast, {
							text: toast.text,
							onDone: () => setToast(void 0)
						}, toast.id)
					]
				})
			});
		}
		//#endregion
		//#region src/client/draft.tsx
		/**
		* Optimistic settings draft state with sessionStorage persistence and three-way rebase against concurrent saves.
		*/
		const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
		const isRecord = (value) => !!value && typeof value === "object" && !Array.isArray(value);
		const LIST_KEYS = ["id", "chatId"];
		const named = (list, field) => list.every((item) => isRecord(item) && typeof item[field] === "string") && new Set(list.map((item) => item[field])).size === list.length;
		/**
		* Three-way merge between `base`, local `mine`, and remote `theirs`.
		* Merges objects by key and arrays of keyed records (`id` or `chatId`) by element: a key or element removed by one side is
		* deleted if the other side left it unchanged; a removal against a modification keeps `mine` and is recorded in `conflicts`.
		*/
		function merge3(base, mine, theirs, conflicts = [], path = []) {
			if (same(mine, base) || same(mine, theirs)) return theirs;
			if (same(theirs, base)) return mine;
			if (Array.isArray(mine) && Array.isArray(theirs) && (base === void 0 || Array.isArray(base))) {
				const lists = [
					base ?? [],
					mine,
					theirs
				];
				const field = LIST_KEYS.find((name) => lists.every((list) => named(list, name)));
				if (field) return mergeList(lists, field, conflicts, path);
			}
			if (!isRecord(base) || !isRecord(mine) || !isRecord(theirs)) {
				conflicts.push(path);
				return mine;
			}
			const merged = {};
			for (const key of /* @__PURE__ */ new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
				const value = merge3(base[key], mine[key], theirs[key], conflicts, [...path, key]);
				if (value !== void 0) merged[key] = value;
			}
			return merged;
		}
		function mergeList([base, mine, theirs], field, conflicts, path) {
			const name = (item) => String(item[field]);
			const [before, ours, others] = [
				base,
				mine,
				theirs
			].map((list) => new Map(list.map((item) => [name(item), item])));
			const order = theirs.map(name);
			mine.forEach((item, index) => {
				if (order.includes(name(item))) return;
				const previous = mine.slice(0, index).map(name).reverse().find((key) => order.includes(key));
				order.splice(previous === void 0 ? 0 : order.indexOf(previous) + 1, 0, name(item));
			});
			return order.flatMap((key) => {
				const value = merge3(before.get(key), ours.get(key), others.get(key), conflicts, [...path, key]);
				return value === void 0 ? [] : [value];
			});
		}
		function read(key) {
			if (!key) return void 0;
			try {
				const stored = JSON.parse(sessionStorage.getItem(key) ?? "null");
				return stored && "base" in stored && "value" in stored && Number.isInteger(stored.revision) ? stored : void 0;
			} catch (error) {
				return;
			}
		}
		const FAILURES = /* @__PURE__ */ new Set([
			"conflict",
			"invalid",
			"failed",
			"unstored"
		]);
		/**
		* State machine for a settings draft.
		* Holds submitted values in `awaitingRevision` until the polled revision catches up, and rebases active edits onto newer remote revisions via `merge3`.
		*/
		function draftReducer(state, action) {
			const { phase, draft, seen } = state;
			switch (action.type) {
				case "edit":
					if (phase === "saving" || phase === "awaitingRevision") return state;
					if (same(action.value, action.saved)) return {
						phase: "clean",
						seen
					};
					return {
						phase: "editing",
						seen,
						notice: state.notice && FAILURES.has(state.notice.kind) ? state.notice : void 0,
						draft: {
							base: draft?.base ?? action.saved,
							value: action.value,
							revision: draft?.revision ?? action.revision ?? 0,
							...action.meta === void 0 ? {} : { meta: action.meta }
						}
					};
				case "discard": return phase === "saving" || phase === "awaitingRevision" ? state : {
					phase: "clean",
					seen
				};
				case "submit": return phase === "editing" ? {
					...state,
					phase: "saving"
				} : state;
				case "saved": return phase === "saving" && draft ? {
					phase: "awaitingRevision",
					seen,
					sent: {
						value: draft.value,
						revision: action.revision,
						restarting: action.restarting
					}
				} : state;
				case "refused": return {
					...state,
					phase: phase === "saving" ? "editing" : phase,
					notice: action.notice
				};
				case "revisionArrived": {
					if (phase === "saving") return state;
					const { revision, saved } = action;
					if (state.sent) return revision >= state.sent.revision ? {
						phase: "clean",
						seen: revision
					} : {
						...state,
						seen: revision
					};
					if (!draft || draft.revision === revision) return {
						...state,
						seen: revision
					};
					const paths = [];
					const value = merge3(draft.base, draft.value, saved, paths);
					if (same(value, saved)) return {
						phase: "clean",
						seen: revision
					};
					return {
						phase: "editing",
						seen: revision,
						draft: {
							...draft,
							base: saved,
							value,
							revision
						},
						notice: paths.length ? {
							kind: "conflict",
							revision,
							paths
						} : {
							kind: "merged",
							revision
						}
					};
				}
			}
		}
		function saveBarText(t, { phase, sent, notice }, words = {}) {
			switch (notice?.kind) {
				case "conflict": return {
					error: words.conflict?.(notice.revision, notice.paths) ?? t("saveConflict"),
					status: ""
				};
				case "invalid": return {
					error: t("invalidSettings", { fields: notice.fields.join(t("listSeparator")) }),
					status: ""
				};
				case "failed": return {
					error: notice.error,
					status: ""
				};
				case "unstored": return {
					error: t("draftFailed", { error: notice.error }),
					status: ""
				};
				case "merged": return { status: words.merged?.(notice.revision) ?? t("saveMerged") };
				case "rebasing": return { status: t("saveRebasing") };
			}
			if (phase === "awaitingRevision") return { status: t(sent?.restarting ? "savedRestarting" : "saved") };
			return { status: phase === "clean" ? t("saved") : words.editing ?? t(notice?.kind === "restored" ? "draftRestored" : "draftKept") };
		}
		/** Manage a settings draft, persisting unsaved edits in `sessionStorage` and rebasing them when newer server revisions arrive. */
		function useDraft({ key, saved, revision, save, reload }) {
			const { restart } = usePanel();
			const [state, dispatch] = (0, react.useReducer)(draftReducer, void 0, () => {
				const stored = read(key);
				const initial = stored ? {
					phase: "editing",
					draft: stored,
					notice: { kind: "restored" }
				} : { phase: "clean" };
				return revision === void 0 ? initial : draftReducer(initial, {
					type: "revisionArrived",
					saved,
					revision
				});
			});
			if (state.phase !== "saving" && revision !== void 0 && revision !== state.seen) dispatch({
				type: "revisionArrived",
				saved,
				revision
			});
			(0, react.useEffect)(() => {
				if (!key) return;
				try {
					if (state.draft) sessionStorage.setItem(key, JSON.stringify(state.draft));
					else sessionStorage.removeItem(key);
				} catch (failure) {
					dispatch({
						type: "refused",
						notice: {
							kind: "unstored",
							error: errorText(failure)
						}
					});
				}
			}, [key, state.draft]);
			const failed = (failure) => dispatch({
				type: "refused",
				notice: {
					kind: "failed",
					error: errorText(failure)
				}
			});
			const submit = async (event) => {
				event?.preventDefault();
				const { draft } = state;
				if (state.phase !== "editing" || !draft) return;
				dispatch({ type: "submit" });
				let result;
				try {
					result = await save(draft.value, draft.revision, draft.base);
				} catch (failure) {
					const fields = failure instanceof ApiError ? failure.issues.map((issue) => issue.path) : [];
					if (failure instanceof ApiError && failure.status === 409) await reload().then(() => dispatch({
						type: "refused",
						notice: { kind: "rebasing" }
					}), failed);
					else dispatch({
						type: "refused",
						notice: fields.length ? {
							kind: "invalid",
							fields
						} : {
							kind: "failed",
							error: errorText(failure)
						}
					});
					return;
				}
				dispatch({
					type: "saved",
					revision: result.revision,
					restarting: !!result.restarting
				});
				if (result.restarting) restart();
				else await reload().catch(failed);
			};
			return {
				state,
				value: state.sent?.value ?? state.draft?.value ?? saved,
				meta: state.draft?.meta,
				revision: state.draft?.revision ?? revision ?? 0,
				dirty: state.draft !== void 0,
				busy: state.phase === "saving" || state.phase === "awaitingRevision",
				submit,
				edit: (value, meta) => dispatch({
					type: "edit",
					value,
					meta,
					saved,
					revision
				}),
				discard: () => dispatch({ type: "discard" })
			};
		}
		/** Sticky save/discard bar for a settings block; transfers focus back to its parent block when hidden so keyboard navigation does not reset. */
		function SaveBar({ state, dirty, busy, words, status, onDiscard, onSave }) {
			const { t } = usePanel();
			const line = saveBarText(t, state, words);
			const shown = dirty || busy || !!line.error;
			const bar = (0, react.useRef)(null);
			const block = (0, react.useRef)(null);
			const focused = (0, react.useRef)(false);
			(0, react.useLayoutEffect)(() => {
				if (shown) {
					block.current = bar.current?.parentElement ?? null;
					return;
				}
				const lost = !document.activeElement || document.activeElement === document.body;
				if (focused.current && block.current && lost) {
					block.current.tabIndex = -1;
					block.current.focus({ preventScroll: true });
				}
				focused.current = false;
			}, [shown]);
			if (!shown) return null;
			const leave = (next) => {
				if (next && !bar.current?.contains(next)) focused.current = false;
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: bar,
				className: "dt-savebar",
				onFocus: () => {
					focused.current = true;
				},
				onBlur: (event) => leave(event.relatedTarget),
				children: [
					line.error ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dt-error dt-clamp",
						role: "alert",
						children: line.error
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dt-hint",
						"aria-live": "polite",
						children: status ?? line.status
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "sm",
						disabled: !dirty || busy,
						onClick: onDiscard,
						children: t("discard")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
						variant: "primary",
						size: "sm",
						disabled: !dirty || busy,
						...onSave ? { onClick: onSave } : { type: "submit" },
						children: t("save")
					})
				]
			});
		}
		//#endregion
		//#region src/client/marks.ts
		function ticketMark(t, ticket) {
			switch (ticket.stage) {
				case "ended": return {
					label: valueLabel(t, "outcome", ticket.ended?.outcome),
					tone: "neutral",
					dot: "idle",
					icon: "stop"
				};
				case "person": {
					const action = ticket.action;
					const icon = action === "review" ? "review" : action === "failed" ? "alert" : action === "blocked" ? "blocked" : action === "delivery" ? "inbox" : "ask";
					return {
						label: t(`stage.${action}`),
						tone: action === "failed" ? "danger" : "warning",
						dot: action === "failed" ? "error" : "warning",
						icon
					};
				}
				case "working": return ticket.action === "queued" ? {
					label: t("stage.queued"),
					tone: "neutral",
					dot: "idle",
					icon: "queue"
				} : {
					label: t("stage.working"),
					tone: "info",
					dot: "ongoing",
					icon: "running"
				};
				default: return {
					label: t("stage.idle"),
					tone: "neutral",
					dot: "idle",
					icon: "clock"
				};
			}
		}
		const reportDot = (report) => report === "failed" ? "error" : report === "blocked" || report === "waiting" ? "warning" : report === "ready" ? "done" : "ongoing";
		const THREAD_MARKS = {
			error: {
				dot: "error",
				icon: "alert",
				label: "threadPollFailed"
			},
			evaluating: {
				dot: "ongoing",
				icon: "running",
				label: "threadEvaluating"
			},
			queued: {
				dot: "warning",
				icon: "queue",
				label: "threadQueued"
			},
			subscribed: {
				dot: "done",
				icon: "inbox",
				label: "threadSubscribed"
			},
			dormant: {
				dot: "idle",
				icon: "clock",
				label: "threadDormantShort"
			},
			unsubscribed: {
				dot: "idle",
				icon: "hash",
				label: "threadUnsubscribed"
			}
		};
		function threadMark(t, thread) {
			const { dot, icon, label } = THREAD_MARKS[thread.stage];
			return {
				dot,
				icon,
				label: t(label, { count: thread.pending })
			};
		}
		const SOURCE_MARKS = {
			missing: {
				dot: "idle",
				label: "sourceNotInstalled"
			},
			off: {
				dot: "idle",
				label: "sourceOff"
			},
			error: {
				dot: "error",
				label: "sourceState.error"
			},
			setup: {
				dot: "idle",
				label: "sourceState.setup"
			},
			starting: {
				dot: "ongoing",
				label: "sourceState.ongoing"
			},
			paused: {
				dot: "warning",
				label: "sourceState.warning"
			},
			ready: {
				dot: "done",
				label: "sourceState.done"
			}
		};
		const sourceMark = (t, state) => ({
			dot: SOURCE_MARKS[state].dot,
			label: t(SOURCE_MARKS[state].label)
		});
		const DECISION_MARKS = {
			accept: {
				dot: "done",
				icon: "decision",
				tone: "success"
			},
			reopen: {
				dot: "done",
				icon: "refresh",
				tone: "success"
			},
			stop: {
				dot: "idle",
				icon: "stop",
				tone: "danger"
			},
			ignore: {
				dot: "idle",
				icon: "dismiss",
				tone: "neutral"
			},
			unavailable: {
				dot: "warning",
				icon: "alert",
				tone: "warning"
			},
			wouldAccept: {
				dot: "idle",
				icon: "dismiss",
				tone: "warning"
			}
		};
		/** Maps a Decision outcome to its visual mark, distinguishing `wouldAccept` (an ignore that observe mode would have accepted). */
		function decisionMark(t, outcome) {
			return {
				...DECISION_MARKS[outcome],
				label: outcome === "wouldAccept" ? t("wouldAccept") : valueLabel(t, "decision", outcome)
			};
		}
		//#endregion
		//#region src/client/markdown.ts
		function shortUrl(url) {
			try {
				const parsed = new URL(url);
				const path = parsed.pathname.length > 24 ? `${parsed.pathname.slice(0, 24)}…` : parsed.pathname;
				return `${parsed.host}${path === "/" ? "" : path}`;
			} catch (error) {
				return url;
			}
		}
		/** Splits plain text into text and bare-URL link nodes, excluding trailing sentence punctuation from URLs. */
		function linkify(text) {
			return text.split(/(https?:\/\/[^\s)，。]*[^\s)，。.,;:!?'"])/).filter(Boolean).map((part) => /^https?:\/\//.test(part) ? {
				kind: "link",
				text: shortUrl(part),
				url: part
			} : {
				kind: "text",
				text: part
			});
		}
		function inlines(text) {
			return text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/).flatMap((part) => {
				if (/^\*\*[^*]+\*\*$/.test(part)) return [{
					kind: "bold",
					text: part.slice(2, -2)
				}];
				if (/^`[^`]+`$/.test(part)) return [{
					kind: "code",
					text: part.slice(1, -1)
				}];
				const link = /^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/.exec(part);
				return link ? [{
					kind: "link",
					text: link[1],
					url: link[2]
				}] : linkify(part);
			});
		}
		function markdownBlocks(text) {
			const blocks = [];
			let list;
			for (const line of text.split("\n")) {
				const item = /^\s*[-*]\s+(.*)$/.exec(line) ?? /^\s*\d+[.)]\s+(.*)$/.exec(line);
				if (item) {
					const ordered = !/^\s*[-*]/.test(line);
					if (!list || list.ordered !== ordered) blocks.push(list = {
						kind: "list",
						ordered,
						items: []
					});
					list.items.push(item[1]);
					continue;
				}
				list = void 0;
				const heading = /^#{1,6}\s+(.*)$/.exec(line);
				if (line.trim()) blocks.push(heading ? {
					kind: "heading",
					text: heading[1]
				} : {
					kind: "paragraph",
					text: line
				});
			}
			return blocks;
		}
		//#endregion
		//#region src/app/api.ts
		const TICKET_FILTERS = [
			"open",
			"person",
			"working",
			"idle",
			"ended"
		];
		const THREAD_FILTERS = [
			"subscribed",
			"evaluating",
			"recent",
			"all"
		];
		//#endregion
		//#region src/client/route.ts
		/** Typed panel routes, route parser, and sessionStorage location history. */
		const TABS = [
			"overview",
			"source",
			"trigger",
			"eval",
			"execution",
			"settings"
		];
		const SETTINGS_GROUPS = [
			"source",
			"eval",
			"execution",
			"prompts",
			"deployment"
		];
		const HOME = { page: "overview" };
		const settingsRoute = (group, query = {}) => ({
			page: "settings",
			query: {
				group,
				...query
			}
		});
		const setupPage = (place) => place === "deployment" ? settingsRoute("deployment") : settingsRoute("source", { source: place });
		const routeLabel = (t, route) => route.id ? t(route.page === "trigger" ? "term.thread" : "term.ticket") : t(`tab.${route.page}`);
		const pick = (values, value) => values.find((item) => item === value);
		function compact(query) {
			const set = Object.entries(query).filter(([, value]) => value !== void 0);
			return set.length ? Object.fromEntries(set) : void 0;
		}
		/** Validate and normalize a stored route, dropping unrecognized query filters or removed tabs (such as the legacy `policy` tab). */
		function parseRoute(value) {
			const { page, id, query } = value ?? {};
			const text = (name) => typeof query?.[name] === "string" ? query[name] : void 0;
			const record = typeof id === "string" && id ? id : void 0;
			switch (page) {
				case "overview":
				case "source": return { page };
				case "trigger": return record ? {
					page,
					id: record,
					query: compact({ trigger: text("trigger") })
				} : {
					page,
					query: compact({ filter: pick(THREAD_FILTERS, query?.filter) })
				};
				case "eval": return {
					page,
					query: compact({
						filter: pick(DECISION_FILTERS, query?.filter),
						window: query?.window === "24h" ? "24h" : void 0
					})
				};
				case "execution": return record ? {
					page,
					id: record
				} : {
					page,
					query: compact({ filter: pick(TICKET_FILTERS, query?.filter) })
				};
				case "settings": return {
					page,
					query: {
						group: pick(SETTINGS_GROUPS, query?.group) ?? "source",
						...compact({
							source: text("source"),
							version: text("version")
						})
					}
				};
				default: return;
			}
		}
		const ROUTE_KEY = "dsh-superagent/route";
		const lastSettingsGroup = ({ route, group }) => route.page === "settings" ? route.query.group : group ?? "source";
		function initialLocation() {
			try {
				const stored = JSON.parse(sessionStorage.getItem(ROUTE_KEY) ?? "null");
				const route = parseRoute(stored?.route);
				const stack = Array.isArray(stored?.stack) ? stored.stack : [];
				if (route) return {
					route,
					stack: stack.flatMap((item) => parseRoute(item) ?? []),
					group: pick(SETTINGS_GROUPS, stored?.group)
				};
			} catch (error) {}
			return {
				route: HOME,
				stack: []
			};
		}
		function remember(location) {
			try {
				sessionStorage.setItem(ROUTE_KEY, JSON.stringify(location));
			} catch (failure) {}
		}
		//#endregion
		//#region src/client/widgets.tsx
		/** Context-aware shared UI widgets: page/section headers, timestamps, Markdown rendering, and confirmation actions. */
		const external = {
			target: "_blank",
			rel: "noopener noreferrer"
		};
		function When({ at }) {
			const { t } = usePanel();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("time", {
				dateTime: at,
				title: fullTime(at, t("lang")),
				children: when(at, t("lang"))
			});
		}
		function SetupMessage({ problem, lead }) {
			const { t } = usePanel();
			const text = setupText(t, problem);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [lead ? t("setupProblem", { detail: text }) : text, problem.values.output && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "dt-detail dt-mono dt-clamp",
				children: problem.values.output
			})] });
		}
		function Section({ title, count, children, action, hint, badge, icon }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
				className: "dt-section",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h2", {
					className: "dt-section-title",
					children: [
						icon && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dt-section-icon",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
								name: icon,
								size: 14
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dt-section-name",
							children: title
						}),
						count !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dt-count",
							children: count
						}),
						hint && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InfoTip, { text: hint }),
						badge,
						action && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							style: { marginLeft: "auto" },
							children: action
						})
					]
				}), children]
			});
		}
		function Hint({ children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "dt-hint",
				children
			});
		}
		function LabelValue({ label, value }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: "dt-lv",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dt-lv-label",
						children: label
					}),
					" ",
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dt-lv-value",
						children: value
					})
				]
			});
		}
		function KeyValues({ rows }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dl", {
				className: "dt-kv",
				children: rows.map(([key, value], index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					style: { display: "contents" },
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: key }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", { children: value })]
				}, index))
			});
		}
		function Inlines({ parts }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react_jsx_runtime.Fragment, { children: parts.map((part, index) => part.kind === "bold" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: part.text }, index) : part.kind === "code" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
				className: "dt-code",
				children: part.text
			}, index) : part.kind === "link" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
				className: "dt-inline-link",
				href: part.url,
				title: part.url,
				...external,
				children: part.text
			}, index) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react.Fragment, { children: part.text }, index)) });
		}
		/** Renders a safe Markdown subset (headings, lists, paragraphs, bold, inline code, links) without interpreting raw HTML. */
		function MarkdownLite({ text }) {
			const { t } = usePanel();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dt-md",
				children: markdownBlocks(readableMarkers(t, text)).map((block, index) => {
					if (block.kind !== "list") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: block.kind === "heading" ? "dt-md-heading" : void 0,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Inlines, { parts: inlines(block.text) })
					}, index);
					const items = block.items.map((item, at) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Inlines, { parts: inlines(item) }) }, at));
					return block.ordered ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ol", { children: items }, index) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", { children: items }, index);
				})
			});
		}
		function MoreToggle({ open, onToggle }) {
			const { t } = usePanel();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: "dt-textlink dt-more",
				"aria-expanded": open,
				onClick: onToggle,
				children: open ? t("collapse") : t("expand")
			});
		}
		function ClampText({ text }) {
			const [open, setOpen] = (0, react.useState)(false);
			const long = text.length > 480 || text.split("\n").length > 8;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: long && !open ? "dt-event-text dt-clamp-8" : "dt-event-text",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Inlines, { parts: linkify(text) })
			}), long && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MoreToggle, {
				open,
				onToggle: () => setOpen(!open)
			})] });
		}
		function ConfirmButton({ label, title, message, onConfirm, variant = "ghost", icon }) {
			const { t } = usePanel();
			const [open, setOpen] = (0, react.useState)(false);
			const confirm = useAction(onConfirm);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
				variant,
				size: "sm",
				icon: icon && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
					name: icon,
					size: 14
				}),
				onClick: () => setOpen(true),
				children: label
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modal, {
				open,
				onClose: () => setOpen(false),
				title,
				closeLabel: t("close"),
				description: message,
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: () => setOpen(false),
					children: t("cancel")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
					variant: "primary",
					disabled: confirm.busy,
					onClick: () => {
						confirm.run().then((done) => {
							if (done) setOpen(false);
						});
					},
					children: t("confirm")
				})] })
			})] });
		}
		function SessionButton({ sessionId, label, variant = "ghost" }) {
			const { t, openSession, notify } = usePanel();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
				variant,
				size: "sm",
				icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
					name: "session",
					size: 14
				}),
				onClick: () => {
					openSession(sessionId).catch((error) => notify(errorText(error)));
				},
				children: label ?? t("openSession")
			});
		}
		function ExternalLink({ href, children, icon = "external" }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("a", {
				className: "dt-inline-link dt-icon-link",
				href,
				...external,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
					name: icon,
					size: 13
				}), children]
			});
		}
		function ActionLink({ href, children, icon = "external" }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("a", {
				className: "dt-btn dt-btn-outline dt-btn-sm",
				href,
				...external,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dt-btn-icon",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
						name: icon,
						size: 14
					})
				}), children]
			});
		}
		function StageMark({ state, icon, label }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: "dt-stage",
				"data-state": state,
				children: [state === "ongoing" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StateDot, { state: "ongoing" }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
					name: icon,
					size: 14
				}), label]
			});
		}
		function LoadState({ error, loading }) {
			const { t } = usePanel();
			if (error) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "dt-error",
				role: "alert",
				children: error.message
			});
			return loading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("loading") }) : null;
		}
		function LoadMore({ onMore }) {
			const { t } = usePanel();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
				variant: "outline",
				size: "sm",
				icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
					name: "chevron-down",
					size: 14
				}),
				onClick: onMore,
				children: t("loadMore")
			});
		}
		function StatusHead({ hint, settings }) {
			const { t, navigate } = usePanel();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-status-head",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h2", {
					className: "dt-status-title",
					children: [t("statusTitle"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InfoTip, { text: hint })]
				}), settings && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					size: "sm",
					icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "settings" }),
					onClick: () => navigate(settingsRoute(settings)),
					children: t("tab.settings")
				})]
			});
		}
		function PageHead({ title, children }) {
			const { back, backLabel } = usePanel();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-page-head",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					size: "sm",
					icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "chevron-left" }),
					onClick: back,
					children: backLabel
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-page-title",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", { children: title }), children && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dt-actions",
						children
					})]
				})]
			});
		}
		/** Trigger a host setup re-check and restart, prompting for confirmation when running Assignments would be interrupted. */
		function CheckSetupButton() {
			const { t, call, notify, restart } = usePanel();
			const { running } = usePanelData();
			const check = async () => {
				await call("POST setup/check");
				notify(t("setupChecking"));
				restart();
			};
			const action = useAction(check);
			if (running > 0) {
				const message = t("setupCheckInterrupts", { count: running });
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfirmButton, {
					variant: "outline",
					icon: "refresh",
					label: t("setupCheck"),
					title: t("setupCheck"),
					message,
					onConfirm: check
				});
			}
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
				variant: "outline",
				size: "sm",
				icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
					name: "refresh",
					size: 14
				}),
				disabled: action.busy,
				onClick: () => {
					action.run();
				},
				children: t("setupCheck")
			});
		}
		//#endregion
		//#region src/client/rows.tsx
		/** Shared list rows for Tickets, Threads, and Decisions, plus Source fact chips and automated-message run folding. */
		function TicketLine({ ticket, question, onChanged, context }) {
			const { t, call, navigate } = usePanel();
			const status = ticketMark(t, ticket);
			const after = async (request) => {
				await request;
				await onChanged?.();
			};
			const note = question && ticket.note && {
				...ticket.note,
				text: readableMarkers(t, ticket.note.text)
			};
			const answer = ticket.reply && ticket.stage === "person" && ticket.action === "answer" ? ticket.reply : void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
				className: "dt-row dt-link dt-ticket",
				"data-state": question ? status.dot : void 0,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dt-ticket-stage",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StageMark, {
						state: status.dot,
						icon: status.icon,
						label: status.label
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-ticket-body",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-row-title",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dt-open",
								onClick: () => navigate({
									page: "execution",
									id: ticket.id
								}),
								children: ticket.title
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dt-row-meta dt-ticket-meta",
							children: [
								ticket.threads.map((thread) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ThreadChip, { thread }, thread.key)),
								context && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ContextTag, {}),
								ticket.undelivered > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelValue, {
									label: t("ticketUndeliveredLabel"),
									value: ticket.undelivered
								}),
								note ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: note.error ? "dt-ticket-note dt-ticket-note-error" : "dt-ticket-note",
									title: note.text,
									children: note.text
								}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(When, { at: ticket.updatedAt })
							]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-ticket-actions",
							children: onChanged && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
								answer && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ActionLink, {
									href: answer.url,
									icon: "message",
									children: t("answerIn", { source: valueLabel(t, "source", answer.source) })
								}),
								ticket.actions.retry && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfirmButton, {
									variant: "outline",
									icon: "refresh",
									label: t("retry"),
									title: t("retryTitle"),
									message: t("retryConfirm", { title: ticket.title }),
									onConfirm: () => after(call("POST tickets/:id/retry", { id: ticket.id }))
								}),
								ticket.actions.retry && ticket.sessionId && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SessionButton, {
									variant: "outline",
									sessionId: ticket.sessionId
								}),
								ticket.actions.stop && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfirmButton, {
									variant: "outline",
									icon: "stop",
									label: t("stop"),
									title: t("stopConfirmTitle"),
									message: t("stopConfirm", { title: ticket.title }),
									onConfirm: () => after(call("POST tickets/:id/stop", { id: ticket.id }))
								})
							] })
						})
					]
				})]
			});
		}
		function ContextTag() {
			const { t } = usePanel();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Tag, {
				tone: "quiet",
				title: t("contextOnlyHint"),
				children: t("contextOnly")
			});
		}
		/** Thread list row; on a Ticket page, `ticketId` omits that Ticket from fanout targets and `context` marks context-only threads. */
		function ThreadLine({ thread, ticketId, context }) {
			const { t, navigate } = usePanel();
			const live = thread.tickets.filter((ticket) => ticket.state === "open" && ticket.id !== ticketId);
			const { dot, icon, label } = threadMark(t, thread);
			const reaches = live.length > 0 && `${live[0].title}${live.length > 1 ? t("andMore", { count: live.length - 1 }) : ""}`;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
				className: "dt-row dt-link dt-ticket",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dt-ticket-stage",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StageMark, {
						state: dot,
						icon,
						label
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-ticket-body",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-row-title",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dt-open",
								title: thread.pollError,
								onClick: () => navigate({
									page: "trigger",
									id: thread.key
								}),
								children: readableMarkers(t, thread.title)
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-row-quote dt-line",
							children: thread.latest && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
								actorName(t, thread.latest.actor),
								t("labelSeparator"),
								readableMarkers(t, thread.latest.preview) || t("empty")
							] })
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dt-row-meta dt-line",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ThreadChip, { thread }),
								context && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ContextTag, {}),
								thread.pollError ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dt-line-text dt-error-text",
									children: thread.pollError
								}) : reaches && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelValue, {
									label: t("fanoutTo"),
									value: reaches
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(When, { at: thread.lastAt })
							]
						})
					]
				})]
			});
		}
		function DecisionLine({ decision }) {
			const { t, navigate } = usePanel();
			const matched = decision.rules.filter((rule) => rule.matched).map((rule) => rule.name);
			const mark = decisionMark(t, decision.outcome);
			const preview = readableMarkers(t, decision.preview);
			const reason = decision.reason ? reasonLabel(t, decision.reason) : "";
			const open = () => decision.ticketId ? navigate({
				page: "execution",
				id: decision.ticketId
			}) : navigate({
				page: "trigger",
				id: decision.thread,
				query: { trigger: decision.triggerIds[0] ?? "" }
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
				className: "dt-row dt-link dt-ticket",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dt-ticket-stage",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StageMark, {
						state: mark.dot,
						icon: mark.icon,
						label: mark.label
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-ticket-body",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-row-title",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dt-open",
								title: reason || void 0,
								onClick: open,
								children: decision.ticketTitle ?? (decision.threadTitle ? readableMarkers(t, decision.threadTitle) : preview || t("empty"))
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-row-quote dt-line",
							children: preview
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dt-row-meta dt-line",
							children: [
								reason && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dt-line-text",
									children: reason
								}),
								matched.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelValue, {
									label: t("ruleLabel"),
									value: matched.join(t("listSeparator"))
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(When, { at: decision.at })
							]
						})
					]
				})]
			});
		}
		function ThreadChip({ thread }) {
			const { t } = usePanel();
			const cells = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "dt-chip-source",
				children: valueLabel(t, "source", thread.source)
			}), Object.entries(thread.facts).map(([id, fact]) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: fact.problem ? "dt-chip-fact dt-chip-problem" : "dt-chip-fact",
				children: [fact.label && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dt-chip-label",
					children: localized(t, fact.label)
				}), localized(t, fact.value)]
			}, id))] });
			return thread.url ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("a", {
				className: "dt-chip dt-chip-link",
				href: thread.url,
				target: "_blank",
				rel: "noopener noreferrer",
				title: thread.title,
				children: [cells, /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dt-chip-open",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
						name: "external",
						size: 11
					})
				})]
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "dt-chip",
				children: cells
			});
		}
		/** Group consecutive automated items from the same sender so only the newest is shown by default. */
		function automatedRuns(items, sender) {
			const runs = [];
			for (const item of items) {
				const last = runs.at(-1), from = sender(item);
				if (last && from !== void 0 && sender(last.item) === from) last.earlier.push(item);
				else runs.push({
					item,
					earlier: []
				});
			}
			return runs;
		}
		function Earlier({ items }) {
			const { t } = usePanel();
			const [open, setOpen] = (0, react.useState)(false);
			if (!items.length) return null;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: "dt-textlink",
				"aria-expanded": open,
				onClick: () => setOpen(!open),
				children: open ? t("collapse") : t("automatedEarlier", { count: items.length })
			}), open && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
				className: "dt-plain-list dt-hint",
				children: items.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", { children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(When, { at: item.at }),
					" · ",
					readableMarkers(t, item.preview) || t("empty")
				] }, item.id))
			})] });
		}
		//#endregion
		//#region src/client/settings-kit.tsx
		/** Shared settings context, block draft hook, form controls, Source schema field renderer, and configuration history. */
		/** Parse a numeric input string, returning `null` when empty so the server rejects blank required numbers instead of coercing to 0. */
		const numberOf = (text) => text.trim() ? Number(text) : null;
		const SettingsContext = (0, react.createContext)(void 0);
		function useSettings() {
			const value = (0, react.useContext)(SettingsContext);
			if (!value) throw new Error("A settings block rendered outside the settings");
			return value;
		}
		function SettingsProvider({ children }) {
			const { call } = usePanel();
			const { restarts } = usePanelData();
			const { data, error, reload } = usePoll(() => call("GET settings"), [call, restarts]);
			if (!data) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoadState, {
				error,
				loading: true
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(SettingsContext.Provider, {
				value: {
					settings: data,
					reload
				},
				children: [error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoadState, {
					error,
					loading: false
				}), children]
			});
		}
		function useBlockDraft(block, saved, revision, toValue = (draft) => draft) {
			const { t, call, notify } = usePanel();
			const { state } = usePanelData();
			const { reload } = useSettings();
			return useDraft({
				key: `dsh-superagent/draft/${state?.masterId ?? ""}/${block}`,
				saved,
				revision,
				reload,
				save: async (value, from) => {
					const result = await call("PUT settings/:block", {
						block,
						body: {
							value: toValue(value),
							revision: from
						}
					});
					notify(t(result.restarting ? "savedRestarting" : "saved"));
					return result;
				}
			});
		}
		/** Fieldset wrapper that restores focus to the previously active input after a save completes and re-enables the form. */
		function Fields({ disabled, children }) {
			const set = (0, react.useRef)(null);
			const focused = (0, react.useRef)(null);
			(0, react.useLayoutEffect)(() => {
				const active = document.activeElement;
				if (disabled) focused.current = active instanceof HTMLElement && set.current?.contains(active) ? active : null;
				else if (focused.current && (!active || active === document.body)) {
					focused.current.focus({ preventScroll: true });
					focused.current = null;
				}
			}, [disabled]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("fieldset", {
				ref: set,
				className: "dt-fieldset",
				disabled,
				children
			});
		}
		function Field({ label, hint, note, children }) {
			const id = (0, react.useId)();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-field",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
						className: "dt-field-head",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("label", {
							htmlFor: id,
							children: label
						}), hint && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InfoTip, { text: hint })]
					}),
					(0, react.cloneElement)(children, { id }),
					note && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: note })
				]
			});
		}
		function SwitchRow({ label, hint, checked, onChange }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-switch-row",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-field-head",
					children: [label, hint && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InfoTip, { text: hint })]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
					checked,
					onChange,
					label
				})]
			});
		}
		function ModelField({ id, value, onChange }) {
			const { t, call } = usePanel();
			const [catalog, setCatalog] = (0, react.useState)();
			const [error, setError] = (0, react.useState)();
			(0, react.useEffect)(() => {
				call("GET models").then(setCatalog, (failure) => setError(errorText(failure)));
			}, [call]);
			const current = {
				provider: value?.provider ?? "",
				model: value?.model ?? "",
				effort: value?.reasoningEffort ?? ""
			};
			const set = (next) => {
				const { provider, model, effort } = {
					...current,
					...next
				};
				onChange(provider.trim() || model.trim() || effort.trim() ? {
					provider,
					model,
					...effort ? { reasoningEffort: effort } : {}
				} : null);
			};
			const models = catalog?.groups.find((group) => group.id === current.provider.trim())?.models ?? [];
			const fallback = catalog?.default;
			const input = (name, label, placeholder) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
				label,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
					list: `${id}-${name}s`,
					spellCheck: false,
					placeholder,
					value: current[name],
					onChange: (event) => set({ [name]: event.target.value })
				})
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-model",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: fallback ? t("defaultModel", { model: `${fallback.provider} / ${fallback.model}${fallback.reasoningEffort ? ` · ${fallback.reasoningEffort}` : ""}` }) : t("defaultModelUnavailable") }),
					error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dt-error",
						children: t("modelCatalogError", { error })
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dt-grid3",
						children: [
							input("provider", t("modelProvider"), t("modelInherit")),
							input("model", t("modelName"), t("modelInherit")),
							input("effort", t("modelEffort"), t("modelEffortDefault"))
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("datalist", {
						id: `${id}-providers`,
						children: catalog?.groups.map((group) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
							value: group.id,
							children: group.name
						}, group.id))
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("datalist", {
						id: `${id}-models`,
						children: models.map((model) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
							value: model.id,
							children: model.name
						}, model.id))
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("datalist", {
						id: `${id}-efforts`,
						children: (models.find((model) => model.id === current.model.trim())?.reasoning?.efforts ?? []).map((effort) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
							value: effort.id,
							children: effort.name
						}, effort.id))
					})
				]
			});
		}
		function changeText(t, change, sources) {
			const source = sources.find((item) => item.id === change.source);
			const field = (change.part ? source?.policy?.fields : source?.fields)?.find((item) => item.key === change.field);
			const shown = (value) => value === void 0 || value === null || value === "" ? t("unsetValue") : typeof value === "boolean" ? t(value ? "yes" : "no") : change.code === "mode" ? valueLabel(t, "mode", String(value)) : String(value);
			return t(`change.${change.code}`, {
				items: (change.items ?? []).map((item) => source?.labels[item] ?? item).join(t("listSeparator")),
				from: shown(change.from),
				to: shown(change.to),
				name: change.name ?? "",
				source: source ? localized(t, source.title) : change.source ?? "",
				field: field ? localized(t, field.label) : change.field ?? ""
			});
		}
		/**
		* Collapsible revision history for the specified settings blocks, optionally including all Policy-changing saves.
		* Revisions saved before per-block tracking existed have no `block` and appear under `policy`.
		*/
		function ConfigHistory({ blocks, versions, focus }) {
			const { t, call } = usePanel();
			const { settings } = useSettings();
			const { sources } = settings;
			const [open, setOpen] = (0, react.useState)(!!focus);
			const [data, setData] = (0, react.useState)();
			const [error, setError] = (0, react.useState)();
			const revisions = JSON.stringify([Object.values(settings.blocks).map((block) => block.revision), sources.map((source) => source.revision)]);
			(0, react.useEffect)(() => {
				if (open) call("GET policy/history").then(setData, (failure) => setError(errorText(failure)));
			}, [
				open,
				call,
				revisions
			]);
			const listed = (block) => block ? blocks.some((item) => item === block || item.endsWith(":") && block.startsWith(item)) : blocks.includes("policy");
			const items = data?.items.filter((item) => versions && item.policyChanged || listed(item.block)) ?? [];
			const target = focus ? items.filter((item) => item.policyChanged && item.policyVersion.startsWith(focus)).at(-1) : void 0;
			const scroll = (element) => {
				if (element && !element.dataset.scrolled) {
					element.dataset.scrolled = "1";
					element.scrollIntoView?.({ block: "center" });
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DisclosureRow, {
				icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "history" }),
				title: t("configHistory"),
				open,
				onToggle: () => setOpen(!open),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-disclosure-body",
					children: [error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: "dt-error",
						children: error
					}), data && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("historyIntro") }),
						focus && !target && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("policyVersionUnrecorded", { version: focus.slice(0, 8) }) }),
						items.length ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
							className: "dt-timeline",
							children: items.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: item === target ? "dt-event dt-highlight" : "dt-event",
								ref: item === target ? scroll : void 0,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dt-row-title",
										children: t("historyItem", {
											revision: item.revision,
											source: valueLabel(t, "historySource", item.source)
										})
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dt-event-foot",
										children: [when(item.savedAt, t("lang")), item.policyChanged && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [" · ", t("historyPolicyChanged", { version: item.policyVersion.slice(0, 8) })] })]
									}),
									item.changes === null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("historyNoBaseline") }) : item.changes.length ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
										className: "dt-changes",
										children: item.changes.map((change, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: changeText(t, change, sources) }, index))
									}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("historyNoChanges") }),
									item.notified.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("historyNotified", {
										count: item.notified.length,
										titles: item.notified.map((ticket) => ticket.title).join(t("listSeparator"))
									}) })
								]
							}, item.revision))
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("historyEmpty") })
					] })]
				})
			});
		}
		const ROWS_SHOWN = 6;
		const byName = ([, a], [, b]) => a.localeCompare(b);
		function RowsField({ field, value, saved, onChange, labels, refreshLabels }) {
			const { t, notify } = usePanel();
			const [open, setOpen] = (0, react.useState)(false);
			const refresh = useAction(async () => {
				try {
					const added = await refreshLabels();
					notify(added.length ? t("labelsAdded", { names: added.join(t("listSeparator")) }) : t("labelsCurrent"));
				} catch (failure) {
					notify(t("labelsFailed", { error: errorText(failure) }));
				}
			});
			const label = localized(t, field.label), hint = localized(t, field.hint);
			const rows = Array.isArray(value) ? value : [];
			const set = (index, row) => onChange(rows.map((item, position) => position === index ? row : item));
			const key = field.columns[0];
			const savedKeys = new Set((Array.isArray(saved) ? saved : []).map((row) => row[key.key]));
			const choose = key.type === "text" && key.choose && Object.keys(labels).length ? localized(t, key.choose) : "";
			const choices = (id) => Object.entries(labels).filter(([option]) => option === id || !rows.some((other) => other[key.key] === option)).sort(byName);
			const blank = Object.fromEntries(field.columns.map((column) => [column.key, column.type === "select" ? column.options[0].value : ""]));
			const named = field.columns[1]?.type === "text" ? field.columns[1] : void 0;
			const rowName = (row) => named && row[named.key] || labels[row[key.key] ?? ""] || row[key.key] || "";
			const cell = (row, index, column) => {
				const id = row[key.key] ?? "", change = (next) => set(index, {
					...row,
					[column.key]: next
				});
				if (column === key && (savedKeys.has(id) || !choose && labels[id])) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: labels[id] ? "dt-row-label" : "dt-row-label dt-mono",
					title: id,
					children: labels[id] ?? id
				}, column.key);
				if (column === key && choose) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
					className: "dt-select",
					"aria-label": choose,
					required: true,
					value: id,
					onChange: (event) => change(event.target.value),
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
						value: "",
						disabled: true,
						children: choose
					}), choices(id).map(([option, name]) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
						value: option,
						children: name
					}, option))]
				}, column.key);
				if (column.type === "select") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
					className: "dt-select",
					"aria-label": localized(t, column.label),
					value: row[column.key] ?? "",
					onChange: (event) => change(event.target.value),
					children: column.options.map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
						value: option.value,
						children: localized(t, option.label)
					}, option.value))
				}, column.key);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
					className: column.optional ? void 0 : "dt-mono",
					"aria-label": localized(t, column.label),
					placeholder: localized(t, column.label),
					required: !column.optional,
					pattern: column.pattern,
					spellCheck: false,
					value: row[column.key] ?? "",
					onChange: (event) => change(event.target.value)
				}, column.key);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-field",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dt-subhead",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: "dt-field-head",
							children: [
								label,
								hint && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InfoTip, { text: hint }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dt-count",
									children: rows.length || ""
								})
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: "dt-subhead-actions",
							children: [key.type === "text" && key.refresh && refreshLabels && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								className: refresh.busy ? "dt-btn-busy" : void 0,
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "refresh" }),
								disabled: refresh.busy,
								"aria-busy": refresh.busy,
								onClick: () => {
									refresh.run();
								},
								children: localized(t, key.refresh)
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "plus" }),
								onClick: () => {
									setOpen(true);
									onChange([...rows, blank]);
								},
								children: t("addRow")
							})]
						})]
					}),
					rows.length > ROWS_SHOWN && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dt-textlink dt-rows-summary",
						"aria-expanded": open,
						onClick: () => setOpen(!open),
						children: open ? t("collapse") : rows.map(rowName).join(t("listSeparator"))
					}),
					(rows.length <= ROWS_SHOWN || open) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: "dt-rows",
						style: { ["--dt-columns"]: field.columns.length },
						children: rows.map((row, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
							className: "dt-rows-item",
							children: [field.columns.map((column) => cell(row, index, column)), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "trash" }),
								"aria-label": t("removeRow", { name: labels[row[key.key] ?? ""] || row[key.key] || label }),
								onClick: () => onChange(rows.filter((_, position) => position !== index))
							})]
						}, index))
					})
				]
			});
		}
		function SourceField({ field, value, saved, fact, onChange, labels, refreshLabels }) {
			const { t, navigate } = usePanel();
			const label = localized(t, field.label), hint = localized(t, field.hint);
			switch (field.type) {
				case "switch": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SwitchRow, {
					label,
					hint,
					checked: value === true,
					onChange
				});
				case "select": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label,
					hint,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
						className: "dt-segmented dt-field-segmented",
						label,
						value: String(value ?? field.options[0].value),
						options: field.options.map((option) => ({
							value: option.value,
							label: localized(t, option.label)
						})),
						onChange
					})
				});
				case "number": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label,
					hint,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
						type: "number",
						min: field.min,
						max: field.max,
						required: true,
						value: String(value ?? ""),
						onChange: (event) => onChange(event.target.value === "" ? "" : Number(event.target.value))
					})
				});
				case "text": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
					label,
					hint,
					note: localized(t, fact),
					children: field.choose && Object.keys(labels).length ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
						className: "dt-select",
						value: String(value ?? ""),
						onChange: (event) => onChange(event.target.value),
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: "",
								children: localized(t, field.choose)
							}),
							value && !labels[String(value)] ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: String(value),
								children: String(value)
							}) : null,
							Object.entries(labels).sort(byName).map(([option, name]) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: option,
								children: name
							}, option))
						]
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
						value: String(value ?? ""),
						readOnly: field.readonly,
						pattern: field.pattern,
						spellCheck: false,
						onChange: (event) => onChange(event.target.value)
					})
				});
				case "fact": return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-field",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: "dt-field-head",
							children: [label, hint && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InfoTip, { text: hint })]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dt-mono",
							children: localized(t, fact) || t("empty")
						}),
						field.settings && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dt-textlink",
							onClick: () => navigate(settingsRoute(field.settings)),
							children: t(`openSettingsOf.${field.settings}`)
						}) })
					]
				});
				case "rows": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(RowsField, {
					field,
					value,
					saved,
					onChange,
					labels,
					refreshLabels
				});
			}
		}
		//#endregion
		//#region src/client/eval.tsx
		/** Eval status view (Decision log) and Eval settings group (Policy rules, per-Source admission, and assessor settings). */
		function EvalStatus({ filter, window, paused }) {
			const { t, call, navigate } = usePanel();
			const [limit, setLimit] = (0, react.useState)(30);
			const { data, error } = usePoll(() => call("GET decisions", { query: {
				limit,
				kind: DECISION_KINDS[filter],
				...window ? { window } : {}
			} }), [
				filter,
				limit,
				window
			]);
			const show = (key, last24h) => navigate({
				page: "eval",
				query: {
					...key === "work" ? {} : { filter: key },
					...last24h ? { window: "24h" } : {}
				}
			}, true);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusHead, {
					hint: t("evalStatusIntro"),
					settings: "eval"
				}),
				paused && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
					className: "dt-banner",
					children: [
						t("evalRecordsPaused"),
						" ",
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dt-textlink",
							onClick: () => navigate({ page: "execution" }),
							children: t("resumeWhere")
						})
					]
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-filters",
					children: [DECISION_FILTERS.map((key) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Pill, {
						active: filter === key,
						onClick: () => {
							setLimit(30);
							show(key, !!window);
						},
						children: t(`decisionFilter.${key}`)
					}, key)), window && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: "dt-filter-gap" }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Pill, {
						active: true,
						onClick: () => show(filter, false),
						children: t("lastDayOnly")
					})] })]
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoadState, {
					error,
					loading: !data
				}),
				data && (data.items.length ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
					className: "dt-list",
					children: data.items.map((decision) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DecisionLine, { decision }, decision.id))
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("none") })),
				data?.next_offset != null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoadMore, { onMore: () => setLimit(limit + 30) })
			] });
		}
		function RuleRow({ rule, expanded, onToggle, onChange, onDuplicate, onRemove }) {
			const { t } = usePanel();
			const name = rule.name.trim() || t("newRule");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
				className: "dt-rule",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(DisclosureRow, {
					icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dt-rule-dot",
						"data-enabled": rule.enabled || void 0
					}),
					title: name,
					open: expanded,
					onToggle,
					collapsedContent: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dt-rule-preview",
						children: rule.instruction
					}),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dt-rule-body",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
								label: t("ruleName"),
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
									value: rule.name,
									required: true,
									maxLength: LIMITS.ruleName,
									onChange: (event) => onChange({
										...rule,
										name: event.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
								label: t("ruleInstruction"),
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
									className: "dt-textarea",
									rows: 4,
									required: true,
									maxLength: LIMITS.ruleInstruction,
									value: rule.instruction,
									placeholder: t("ruleInstructionPlaceholder"),
									onChange: (event) => onChange({
										...rule,
										instruction: event.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dt-actions",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "sm",
									icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "copy" }),
									onClick: onDuplicate,
									children: t("duplicate")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "sm",
									icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "trash" }),
									onClick: onRemove,
									children: t("remove")
								})]
							})
						]
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
					className: "dt-rule-switch",
					checked: rule.enabled,
					onChange: (enabled) => onChange({
						...rule,
						enabled
					}),
					label: t("ruleEnable", { name })
				})]
			});
		}
		function SourcePart({ source, part, saved, dirty, onChange, reload }) {
			const { t, call, notify } = usePanel();
			const policy = source.policy;
			const sync = policy.sync;
			const run = useAction(() => call("POST policy-sync/:id", { id: source.id }), { reload });
			const syncNow = () => {
				if (dirty) notify(t("syncNeedsSave"));
				else run.run();
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-part",
				children: [
					policy.fields.map((field) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SourceField, {
						field,
						value: part[field.key],
						saved: saved[field.key],
						fact: void 0,
						labels: source.labels,
						onChange: (next) => onChange({
							...part,
							[field.key]: next
						})
					}, field.key)),
					sync && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dt-row-buttons",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "sm",
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "refresh" }),
								disabled: run.busy || !sync.ready,
								onClick: syncNow,
								children: localized(t, sync.label)
							}),
							sync.health?.state === "ready" && sync.health.at && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelValue, {
								label: t("syncDone"),
								value: when(sync.health.at, t("lang"))
							}),
							sync.health?.state === "error" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dt-error dt-clamp",
								children: sync.health.detail
							})
						]
					}),
					policy.rows ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AdmissionTable, {
						rows: policy.rows,
						labels: source.labels,
						table: part.admission ?? {},
						explicit: localized(t, policy.explicit),
						onChange: (admission) => onChange({
							...part,
							admission
						})
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dt-field",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dt-field-head",
							children: t("explicitRequest")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: localized(t, policy.explicit) })]
					})
				]
			});
		}
		const CELLS = [
			"listedUnaddressed",
			"unlistedAddressed",
			"unlistedUnaddressed"
		];
		function AdmissionTable({ rows, labels, table, explicit, onChange }) {
			const { t } = usePanel();
			const name = (row) => labels[row.id] ?? localized(t, row.label);
			const set = (row, cell, value) => onChange({
				...table,
				[row]: {
					...table[row],
					[cell]: value
				}
			});
			const select = (row, cell) => {
				const value = table[row.id]?.[cell] ?? ADMISSION_DEFAULTS[cell];
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: "dt-admission-cell",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("select", {
						className: "dt-select",
						"aria-label": `${name(row)} · ${t(`admissionCell.${cell}`)}`,
						value,
						onChange: (event) => set(row.id, cell, event.target.value),
						children: ADMISSION_OPTIONS[cell].map((option) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
							value: option,
							children: t(`admissionValue.${option}`)
						}, option))
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dt-admission-slot",
						children: cell === "unlistedAddressed" && value === "explicit" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InfoTip, {
							text: t("admissionAnyoneWarning"),
							icon: "alert",
							warn: true
						})
					})]
				}) }, cell);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Section, {
				title: t("admission"),
				hint: t("admissionHint"),
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: explicit }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
						className: "dt-table dt-admission",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("thead", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
								rowSpan: 2,
								children: t("admissionScope")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("admissionListed") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
								colSpan: 2,
								children: t("admissionUnlisted")
							})
						] }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("admissionUnaddressed") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("admissionAddressed") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("admissionUnaddressed") })
						] })] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: rows.map((row) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("td", {
							className: "dt-admission-scope",
							children: [name(row), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: localized(t, row.note) })]
						}), CELLS.map((cell) => row.cells[cell] ? select(row, cell) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
							className: "dt-admission-na",
							"aria-label": t("admissionNotReceived"),
							children: "—"
						}, cell))] }, row.id)) })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("admissionFootnote") })
				]
			});
		}
		function PolicyBlock() {
			const { t } = usePanel();
			const { settings: { blocks, sources, policyVersion }, reload } = useSettings();
			const draft = useBlockDraft("policy", blocks.policy.value, blocks.policy.revision);
			const policy = draft.value;
			const [expanded, setExpanded] = (0, react.useState)(/* @__PURE__ */ new Set());
			const parts = sources.filter((source) => source.installed && source.policy);
			const [tab, setTab] = (0, react.useState)();
			const current = parts.find((source) => source.id === tab) ?? parts[0];
			const edit = (next) => draft.edit({
				...policy,
				...next
			});
			const toggle = (id) => {
				const next = new Set(expanded);
				if (next.has(id)) next.delete(id);
				else next.add(id);
				setExpanded(next);
			};
			const insert = (rule, at) => {
				setExpanded(/* @__PURE__ */ new Set([...expanded, rule.id]));
				edit({ rules: [
					...policy.rules.slice(0, at),
					rule,
					...policy.rules.slice(at)
				] });
			};
			const reveal = (target) => {
				if (target instanceof Element && target.closest(".dt-rules")) setExpanded(new Set(policy.rules.map((rule) => rule.id)));
			};
			const part = (id) => policy.sources[id] ?? { allowed: [] };
			const add = () => insert({
				id: crypto.randomUUID(),
				name: "",
				enabled: true,
				instruction: ""
			}, policy.rules.length);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
				className: "dt-form dt-block",
				onSubmit: (event) => {
					draft.submit(event);
				},
				onInvalidCapture: (event) => reveal(event.target),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Fields, {
					disabled: draft.busy,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h2", {
							className: "dt-block-title",
							children: [t("term.policy"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InfoTip, { text: t("policyIntro") })]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
							className: "dt-flow",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelValue, {
								label: t("policyVersion"),
								value: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dt-mono",
									children: policyVersion.slice(0, 8)
								})
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InfoTip, { text: t("policyVersionHint") })]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Section, {
							title: t("rules"),
							hint: t("rulesHint"),
							action: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "plus" }),
								onClick: add,
								children: t("addRule")
							}),
							children: policy.rules.length ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
								className: "dt-rules",
								children: policy.rules.map((rule, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(RuleRow, {
									rule,
									expanded: expanded.has(rule.id),
									onToggle: () => toggle(rule.id),
									onChange: (next) => edit({ rules: policy.rules.map((item, position) => position === index ? next : item) }),
									onDuplicate: () => insert({
										...rule,
										id: crypto.randomUUID(),
										name: `${rule.name}${t("copySuffix")}`.slice(0, LIMITS.ruleName)
									}, index + 1),
									onRemove: () => edit({ rules: policy.rules.filter((_, position) => position !== index) })
								}, rule.id))
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("rulesEmpty") })
						}),
						current && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Section, {
							title: t("policyPerSource"),
							hint: t("policyPerSourceHint"),
							children: [parts.length > 1 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dt-subtabs",
								role: "tablist",
								"aria-label": t("policyPerSource"),
								children: parts.map((source) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									role: "tab",
									"aria-selected": source === current,
									className: "dt-subtab",
									onClick: () => setTab(source.id),
									children: localized(t, source.title)
								}, source.id))
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SourcePart, {
								source: current,
								part: part(current.id),
								saved: blocks.policy.value.sources[current.id] ?? {},
								dirty: draft.dirty,
								reload,
								onChange: (next) => edit({ sources: {
									...policy.sources,
									[current.id]: next
								} })
							}, current.id)]
						})
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SaveBar, {
					...draft,
					onDiscard: draft.discard
				})]
			});
		}
		function EvalBlock() {
			const { t } = usePanel();
			const block = useSettings().settings.blocks.eval;
			const draft = useBlockDraft("eval", {
				...block.value,
				timeoutSeconds: String(block.value.timeoutSeconds)
			}, block.revision, (value) => ({
				...value,
				timeoutSeconds: numberOf(value.timeoutSeconds)
			}));
			const value = draft.value;
			const edit = (next) => draft.edit({
				...value,
				...next
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
				className: "dt-form dt-block",
				onSubmit: (event) => {
					draft.submit(event);
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Fields, {
					disabled: draft.busy,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h2", {
							className: "dt-block-title",
							children: [t("evalSettings"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InfoTip, { text: t("evalIntro") })]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Section, {
							title: t("acceptMode"),
							hint: t(`modeOption.${value.mode}`),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
								className: "dt-segmented",
								label: t("acceptMode"),
								value: value.mode,
								onChange: (mode) => edit({ mode }),
								options: [
									"off",
									"observe",
									"auto"
								].map((mode) => ({
									value: mode,
									label: valueLabel(t, "mode", mode),
									title: t(`modeOption.${mode}`)
								}))
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
							label: t("evalTimeout"),
							hint: t("evalTimeoutHint"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
								type: "number",
								min: LIMITS.evalTimeoutSeconds.min,
								max: LIMITS.evalTimeoutSeconds.max,
								required: true,
								value: value.timeoutSeconds,
								onChange: (event) => edit({ timeoutSeconds: event.target.value })
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Section, {
							title: t("assessorModel"),
							hint: t("assessorModelHint"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ModelField, {
								id: "dt-eval-model",
								value: value.model,
								onChange: (model) => edit({ model })
							})
						})
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SaveBar, {
					...draft,
					onDiscard: draft.discard
				})]
			});
		}
		function EvalSettings({ version }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-form",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PolicyBlock, {}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(EvalBlock, {}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfigHistory, {
						blocks: ["policy", "eval"],
						versions: true,
						...version ? { focus: version } : {}
					})
				]
			});
		}
		//#endregion
		//#region src/client/execution.tsx
		/** Execution status view (active Tickets and pause control) and Execution settings group (Executor capacity and workspace environment). */
		function ExecutionStatus({ filter: current, state, reload }) {
			const { t, call, navigate } = usePanel();
			const [limit, setLimit] = (0, react.useState)(20);
			const { data, error, reload: reloadTickets } = usePoll(() => call("GET tickets", { query: {
				state: current,
				limit
			} }), [current, limit]);
			const { paused, load: { maxWorkers } } = state;
			const pause = async () => {
				await call("POST executor/pause", { body: { paused: !paused } });
				await reload();
			};
			const status = state.setup.problem ? {
				tone: "warning",
				label: t("executorWaitingSetup")
			} : paused ? {
				tone: "warning",
				label: t("processingPaused")
			} : {
				tone: "ongoing",
				label: t("executorRunning")
			};
			const action = paused ? "resumeProcessing" : "pauseProcessing";
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusHead, {
					hint: t("executionStatusIntro"),
					settings: "execution"
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-row-meta dt-status-line",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dt-status-text",
							"data-state": status.tone,
							children: status.label
						}),
						!state.setup.problem && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelValue, {
							label: t("executingLabel"),
							value: `${state.load.running} / ${maxWorkers}`
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelValue, {
							label: t("queuedLabel"),
							value: state.load.queued
						})] }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfirmButton, {
							variant: "outline",
							icon: paused ? "play" : "pause",
							label: t(action),
							title: t(action),
							message: t(paused ? "resumeProcessingConfirm" : "pauseProcessingConfirm"),
							onConfirm: pause
						})
					]
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dt-filters",
					children: TICKET_FILTERS.map((value) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Pill, {
						active: current === value,
						onClick: () => {
							setLimit(20);
							navigate({
								page: "execution",
								query: value === "open" ? {} : { filter: value }
							}, true);
						},
						children: t(`ticketFilter.${value}`)
					}, value))
				}),
				current === "idle" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("idleHint") }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoadState, {
					error,
					loading: !data
				}),
				data && (data.items.length ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
					className: "dt-list",
					children: data.items.map((ticket) => ticket.stage === "person" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TicketLine, {
						ticket,
						question: true,
						onChanged: reloadTickets
					}, ticket.id) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TicketLine, { ticket }, ticket.id))
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("none") })),
				data?.next_offset != null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoadMore, { onMore: () => setLimit(limit + 20) })
			] });
		}
		const firstSentence = (text) => /^[^。；;.]*(?:[。；;]|\.(?=\s|$))?/.exec(text)?.[0] ?? text;
		function EnvironmentVariables({ groups, sources, onPick }) {
			const { t } = usePanel();
			const [open, setOpen] = (0, react.useState)(false);
			const owner = (id) => id === "executor" ? t("term.executor") : localized(t, sources.find((source) => source.id === id)?.title ?? id);
			const count = groups.reduce((sum, group) => sum + group.variables.length, 0);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DisclosureRow, {
				icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "hash" }),
				title: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					t("environmentVariables"),
					" ",
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dt-count",
						children: count
					})
				] }),
				open,
				onToggle: () => setOpen(!open),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-disclosure-body",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("environmentPick") }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
						className: "dt-table",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("environmentKey") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("environmentDescription") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("environmentOwner") })
						] }) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: groups.flatMap((group) => group.variables.map((variable) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dt-textlink dt-mono",
								onClick: () => onPick(variable.key),
								children: variable.key
							}) }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
								title: localized(t, variable.description),
								children: firstSentence(localized(t, variable.description))
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("td", { children: [owner(group.owner), !group.enabled && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "dt-hint",
								children: [" · ", t("sourceOff")]
							})] })
						] }, variable.key))) })]
					})]
				})
			});
		}
		function ExecutionSettings() {
			const { t } = usePanel();
			const { blocks, environment, sources } = useSettings().settings;
			const executor = blocks.executor.value;
			const draft = useBlockDraft("executor", {
				...executor,
				maxWorkers: String(executor.maxWorkers),
				blockedCommands: executor.blockedCommands.join(" ")
			}, blocks.executor.revision, (value) => ({
				...value,
				maxWorkers: numberOf(value.maxWorkers),
				blockedCommands: value.blockedCommands.split(/[\s,]+/).filter(Boolean)
			}));
			const value = draft.value;
			const edit = (next) => draft.edit({
				...value,
				...next
			});
			const prepare = (0, react.useRef)(null);
			const insert = (key) => {
				const field = prepare.current;
				const at = field?.selectionStart ?? value.prepare.length, to = field?.selectionEnd ?? at;
				edit({ prepare: `${value.prepare.slice(0, at)}"$${key}"${value.prepare.slice(to)}` });
				requestAnimationFrame(() => {
					field?.focus();
					const caret = at + key.length + 3;
					field?.setSelectionRange(caret, caret);
				});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-form",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
					className: "dt-form",
					onSubmit: (event) => {
						draft.submit(event);
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Fields, {
						disabled: draft.busy,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dt-form dt-block",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h2", {
									className: "dt-block-title",
									children: [t("term.executor"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InfoTip, { text: t("executorIntro") })]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Section, {
									title: t("executorModel"),
									hint: t("executorModelHint"),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ModelField, {
										id: "dt-worker-model",
										value: value.model,
										onChange: (model) => edit({ model })
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
									label: t("maxWorkers"),
									hint: t("maxWorkersHint"),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
										type: "number",
										min: LIMITS.maxWorkers.min,
										max: LIMITS.maxWorkers.max,
										required: true,
										value: value.maxWorkers,
										onChange: (event) => edit({ maxWorkers: event.target.value })
									})
								})
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dt-form dt-block",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h2", {
									className: "dt-block-title",
									children: [t("term.environment"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InfoTip, { text: t("environmentIntro") })]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
									label: t("executionDirectory"),
									hint: t("executionDirectoryHint"),
									note: value.directory ? void 0 : t("executionDirectoryDefault", { root: environment.root }),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
										className: "dt-mono",
										value: value.directory,
										placeholder: t("executionDirectoryEmpty"),
										spellCheck: false,
										pattern: "/.*",
										onChange: (event) => edit({ directory: event.target.value })
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
									label: t("prepareCommand"),
									hint: t("prepareCommandHint"),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
										ref: prepare,
										className: "dt-textarea dt-mono",
										rows: 3,
										maxLength: LIMITS.prepareCommand,
										spellCheck: false,
										placeholder: t("prepareCommandEmpty"),
										value: value.prepare,
										onChange: (event) => edit({ prepare: event.target.value })
									})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(EnvironmentVariables, {
									groups: environment.variables,
									sources,
									onPick: insert
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
									label: t("blockedCommands"),
									hint: t("blockedCommandsHint"),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
										className: "dt-mono",
										value: value.blockedCommands,
										placeholder: t("blockedCommandsNone"),
										spellCheck: false,
										onChange: (event) => edit({ blockedCommands: event.target.value })
									})
								})
							]
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SaveBar, {
						...draft,
						onDiscard: draft.discard
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfigHistory, { blocks: ["executor", "pause"] })]
			});
		}
		new Intl.Segmenter("zh", { granularity: "word" });
		//#endregion
		//#region src/setup.ts
		const SETUP_PROBLEMS = {
			foreignFile: ["deployment", "{file} was not written by dsh-superagent; move it, or choose another state directory."],
			gitTooOld: ["deployment", "git does not read the github.com credential configuration dsh-superagent writes; dsh-superagent needs git 2.32 or later."],
			environmentFailed: ["deployment", "Preparing the agent environment failed."],
			repositoryUnset: ["github", "The GitHub Source names no repository."],
			agentCliUnset: ["github", "The agent GitHub CLI is not set."],
			agentCliMissing: ["github", "The agent GitHub CLI was not found."],
			agentCliSignedOut: ["github", "The agent GitHub CLI cannot read its account."],
			agentCliNoAccount: ["github", "The agent GitHub CLI did not report a GitHub account."],
			repositoryUnreadable: ["github", "@{account} cannot read {repository}."],
			repositoryUnreported: ["github", "The agent GitHub CLI did not return {repository}."],
			repositoryReadOnly: ["github", "@{account} cannot push to {repository}."],
			feishuCliFailed: ["feishu", "The bot lark-cli does not work."],
			feishuNoApp: ["feishu", "auth status of the bot lark-cli did not report the app."],
			feishuBotNotReady: ["feishu", "The bot identity of app {app} is {status}; configure the app secret with lark-cli."],
			feishuUserIdentity: ["feishu", "The bot lark-cli allows user identities (strict mode {mode}); give the bot its own lark-cli configuration in strict mode bot, as docs/006-deployment.md describes."],
			feishuNoBot: ["feishu", "The Feishu bot API did not return the bot's open_id."]
		};
		//#endregion
		//#region src/sources/host.ts
		/** Fixed English health templates (`{name}` placeholders); the panel localizes each `code` in the interface language. */
		const HEALTH_TEXT = {
			setupPending: "Waiting for the deployment check",
			sourceOff: "Off",
			feishuCliUnset: "The Source is on, and its bot lark-cli is not set",
			feishuBotMissing: "Waiting for the Feishu bot",
			pollFailures: "{count} consecutive failed polls; last: {error}"
		};
		//#endregion
		//#region src/client/locales.ts
		/**
		* Bilingual UI dictionaries (`[zh, en]`) and glossary groupings, following the domain terms in `docs/001-domain.md`.
		*/
		const TEXT = {
			title: ["Superagent", "Superagent"],
			close: [" [EN] ", "Close"],
			cancel: [" [EN] ", "Cancel"],
			confirm: [" [EN] ", "Confirm"],
			loading: [" [EN] …", "Loading…"],
			loadMore: [" [EN] ", "Load more"],
			offline: [" [EN]  dsh-superagent  [EN] 。 [EN] （dsh-superagent status）， [EN] 。", "Cannot reach the dsh-superagent service. Check that it is running (dsh-superagent status), then retry."],
			serverError: ["dsh-superagent  [EN]  [EN] [EN]（{status}）， [EN] 。", "dsh-superagent service error ({status}). Check the log, then retry."],
			requestFailed: [" [EN] failed（{status}）。", "Request failed ({status})."],
			empty: ["—", "—"],
			yes: [" [EN] ", "Yes"],
			no: [" [EN] ", "No"],
			"decision.accept": [" [EN] ", "Accept"],
			"decision.reopen": [" [EN] ", "Reopen"],
			"decision.stop": [" [EN] ", "Stop"],
			"decision.ignore": [" [EN] ", "Ignore"],
			"decision.unavailable": [" [EN] ", "Unavailable"],
			"strength.explicit": [" [EN] ", "Explicit"],
			"strength.inferred": [" [EN] ", "Inferred"],
			"mode.off": [" [EN] ", "Off"],
			"mode.observe": [" [EN] ", "Observe"],
			"mode.auto": ["[EN] [EN] ", "Auto"],
			"source.feishu": ["Feishu", "Feishu"],
			"source.github": ["GitHub", "GitHub"],
			"source.github-issue": ["GitHub Issue", "GitHub Issue"],
			"health.github": ["GitHub  [EN] ", "GitHub Source"],
			"health.feishu": ["Feishu [EN] ", "Feishu Source"],
			"health.history": ["Feishu [EN] ", "Feishu recovery"],
			"health.runtime": ["dsh-superagent", "dsh-superagent"],
			"health.models": [" [EN]  [EN] ", "Model service"],
			"health.assessment": [" [EN]  Session  of  [EN] ", "Evals sent to the main Session"],
			"health.launch": [" [EN] ", "Assignment launches"],
			"health.delivery": [" [EN] ", "Input delivery to Assignments"],
			"health.relay": [" [EN]  Session  of  [EN] ", "Relays to the main Session"],
			"health.notice": [" [EN]  Session  of  [EN] ", "Notices to the main Session"],
			"health.reply": [" [EN]  of  [EN] ", "Messages to Channels"],
			"health.worker": ["executor [EN] ", "Executor event handling"],
			"health.evals": [" [EN]  of  [EN] ", "Unavailable Evals"],
			none: [" [EN] 。", "None."],
			openSession: [" [EN]  Session", "Open Session"],
			stop: [" [EN] ", "Stop"],
			policyVersion: [" [EN] ", "Policy version"],
			mediaMarker: ["[ [EN] ]", "[Media]"],
			forwardMarker: ["[ [EN] ]", "[Merged forward]"],
			ticketId: [" [EN]  id", "Ticket id"],
			wouldAccept: [" [EN] （[EN] [EN] ， [EN] ）", "Ignore (would accept; observe only)"],
			timeline: [" [EN] ", "Trigger timeline"],
			groupMember: ["Feishu [EN] ", "Feishu user"],
			feishuBot: ["Feishu [EN] ", "Feishu bot"],
			unknownMention: ["@ [EN] ", "@someone"],
			automatedNotice: ["[EN] [EN] ", "Automated notice"],
			requeue: ["[EN] [EN]  [EN] ", "Evaluate again"],
			imageMarker: ["[ [EN] ]", "[image]"],
			rules: [" [EN]  [EN] ", "Accept rules"],
			remove: [" [EN] ", "Delete"],
			"historySource.panel": [" [EN] ", "Management page"],
			"historySource.defaults": [" [EN] ", "Plugin defaults"],
			"historySource.tool": [" [EN]  Session  [EN] ", "Main Session tool"],
			"historySource.sync": [" [EN] ", "Sync"],
			"historySource.web": [" [EN] ", "Management page"],
			"historySource.member-sync": [" [EN] ", "Member sync"],
			"historySource.orchestrator-tool": [" [EN]  Session  [EN] ", "Main Session tool"],
			"historySource.internal": [" [EN] ", "Internal"],
			"historySource.policy-sync": [" [EN] ", "Sync"],
			"historySource.sections-migration": [" [EN] ", "Upgrade migration"],
			"historySource.vocabulary-migration": [" [EN] ", "Upgrade migration"],
			"historySource.settings-migration": [" [EN] ", "Upgrade migration"],
			listSeparator: ["、", ", "],
			labelSeparator: ["：", ": "],
			lang: ["zh", "en"],
			automatedEarlier: [" [EN]  {count} [EN][EN] [EN] ", "{count} earlier automated messages from the same sender"],
			collapse: [" [EN] ", "Collapse"],
			expand: [" [EN] ", "Show all"],
			cardMarker: ["[[EN] [EN] ]", "[card message]"],
			setupProblem: [" [EN] passed：{detail}", "Deployment check failed: {detail}"],
			hostNotRunning: ["dsh-superagent  [EN] ： [EN] ； [EN] ，DSH  of  [EN] ， [EN]  of  [EN] [EN]。", "dsh-superagent is not answering: it may be restarting; if this persists, the DSH log names the cause, often a configuration error."],
			savedRestarting: [" [EN] ，dsh-superagent  [EN] ", "Saved; dsh-superagent is restarting"],
			problems: [" [EN] ", "System problems"],
			dismiss: [" [EN] ", "Dismiss"],
			saved: [" [EN] ", "Saved"],
			"tab.settings": [" [EN] ", "Settings"],
			statusTitle: [" [EN] ", "Status"],
			executingLabel: [" [EN] ", "Executing"],
			queuedLabel: [" [EN] ", "Queued"],
			resumeProcessing: [" [EN] ", "Resume processing"],
			resumeProcessingConfirm: [" [EN] [EN] [EN] 、 [EN] 。", "Resuming starts Evals, Assignments and replies again."],
			restartInterrupts: [" [EN]  dsh-superagent：{count}  [EN] in progress of  [EN] ， [EN] 。", "Saving restarts dsh-superagent: {count} running Assignments stop and start again with a recovery note."],
			sourceOff: ["closed", "Off"],
			executorWaitingSetup: ["executor [EN] ", "Executor waiting for the deployment check"],
			panel: ["Superagent", "Superagent"],
			openMaster: [" [EN]  [EN]  Session", "Open main Session"],
			pagesLabel: ["dsh-superagent  [EN] ", "dsh-superagent pages"],
			searchPlaceholder: [" [EN]  [EN] 、 [EN] 、 [EN] ", "Search Tickets, Threads, Triggers or links"],
			searchLabel: [" [EN] ", "Search"],
			searchFound: [" [EN]  {tickets}  [EN]  [EN] 、{threads}  [EN]  [EN] 、{items}  [EN] ", "Found {tickets} Tickets, {threads} Threads and {items} Triggers"],
			searchNone: [" [EN]  [EN] 。 [EN] 、GitHub PR  [EN]  Issue  [EN] 、# [EN] 、Feishu message [EN]  [EN]  om_  [EN]  of  [EN]  id。", "Nothing found. Try Trigger text, a GitHub PR or Issue link, #number, a Feishu message link, or an om_ message id."],
			searchNoneGithub: [" [EN]  [EN] 。 [EN] 、GitHub PR  [EN]  Issue  [EN]  [EN]  # [EN] 。", "Nothing found. Try Trigger text, a GitHub PR or Issue link, or #number."],
			"ticket.ended": [" [EN] ", "ended"],
			sessionListNotReady: ["Session  [EN] ， [EN] 。", "The Session list has not loaded yet; try again shortly."],
			sessionNotListed: ["[EN] [EN]  Session  [EN] ，[EN][EN][EN][EN][EN][EN] [EN]  [EN] 。", "This Session is not in the current list; it may have been archived or deleted."],
			searchFiltered: ["[EN] [EN] [EN]：{reason}", "Filtered by its Source: {reason}"],
			searchFoundCapped: [" [EN]  {tickets}  [EN]  [EN] 、{threads}  [EN]  [EN] 、 [EN]  {items}  [EN] （[EN] [EN]  [EN] ）", "Found {tickets} Tickets, {threads} Threads and the first {items} Triggers (narrow the search)"],
			inThread: [" [EN]  {thread}", "in {thread}"],
			"tab.overview": [" [EN] ", "Overview"],
			"tab.source": [" [EN] ", "Source"],
			"tab.trigger": [" [EN] ", "Trigger"],
			"tab.eval": [" [EN] ", "Eval"],
			"tab.execution": [" [EN] ", "Execution"],
			sourceError: ["{source}  [EN] [EN]", "{source} Source failing"],
			needsYouNone: [" [EN]  of  [EN] 。", "No pending Tickets."],
			pendingTickets: [" [EN]  [EN] ", "Pending Tickets"],
			problemEvalOverdue: [" [EN] [EN] [EN]  [EN] ：{thread}", "Eval overdue: {thread}"],
			problemSetup: [" [EN] passed，dsh-superagent [EN] [EN] ", "Deployment check failed; dsh-superagent takes no work"],
			problemNoSource: [" [EN]  of  [EN] ，[EN] [EN] ", "No Source is running; no Triggers arrive"],
			actionOpenSources: [" [EN]  [EN]  [EN] ", "Turn on a Source"],
			problemPaused: [" [EN] ： [EN]  of  [EN] ， [EN] ， [EN] ", "Processing paused: no new Evals, Assignments or replies"],
			problemReply: ["{source}  [EN] failed（ [EN]  {attempts}  [EN] ）", "{source} reply failing (retried {attempts} times)"],
			problemRuntime: [" [EN] ：{name}", "{name} failing"],
			problemEvalUnavailable: [" [EN]  [EN] ：{thread}", "Eval unavailable: {thread}"],
			sourceErrorHint: [" [EN] [EN] [EN] [EN] [EN]  [EN] [EN][EN] [EN] 。[EN] [EN] [EN] [EN]  of  [EN]  [EN] 。", "The Source retries on every poll. If this persists, check the network and the Source's sign-in."],
			details: [" [EN]  ›", "Details ›"],
			lastDay: [" [EN]  24  [EN] ", "Last 24 hours"],
			flowReceivedLabel: [" [EN] ", "Arrived"],
			flowFilteredLabel: [" [EN] ", "Filtered"],
			flowDroppedLabel: [" [EN] ", "Not sent"],
			flowJudgedLabel: ["[EN] [EN] ", "Evaluated"],
			flowAcceptedLabel: [" [EN]  [EN]  [EN] ", "Accepted or continued"],
			idleLabel: [" [EN] [EN] [EN]  [EN] ", "Waiting for a Trigger"],
			problemNoAllowed: [" [EN] ：[EN] [EN] [EN] of  [EN] ，[EN] [EN] [EN][EN][EN][EN] [EN]  [EN] ", "No one may originate work: the lists on every Source are empty, so no request can become a Ticket"],
			actionAddAllowed: [" [EN] ", "Add senders"],
			"problemSetupFix.github": [" [EN]  [EN]  ›  [EN]  of  GitHub  [EN] ， [EN] ； [EN]  dsh-superagent  [EN]  of （ [EN]  CLI）， [EN] “ [EN] ”。", "Fix it on the GitHub card of the Source settings and save to check again; after a fix outside dsh-superagent, such as signing a CLI in, choose Check again."],
			"problemSetupFix.feishu": [" [EN]  [EN]  ›  [EN]  of Feishu [EN] ， [EN] ； [EN]  dsh-superagent  [EN]  of （ [EN] [EN] [EN] ）， [EN] “ [EN] ”。", "Fix it on the Feishu card of the Source settings and save to check again; after a fix outside dsh-superagent, such as configuring the bot, choose Check again."],
			"problemSetupFix.deployment": [" [EN]  [EN]  [EN] [EN] [EN] ， [EN] ； [EN]  dsh-superagent  [EN]  of （ [EN]  git）， [EN] “ [EN] ”。", "Fix it in the Deployment settings and save to check again; after a fix outside dsh-superagent, such as upgrading git, choose Check again."],
			problemSetupFeishu: ["Feishu [EN] [EN] [EN] passed，Feishu [EN] [EN]", "Feishu bot check failed; the Feishu Source is paused"],
			labelsAdded: [" [EN] ， [EN] ：{names}", "List updated, added: {names}"],
			labelsCurrent: ["[EN][EN][EN] [EN] [EN] [EN] ", "List is up to date"],
			labelsFailed: [" [EN] failed， [EN] ：{error}", "Could not read the list; it stays as it was: {error}"],
			sourceNotInstalled: [" [EN] ", "Plugin not installed"],
			sourceNotInstalledHint: ["[EN][EN][EN] [EN]  [EN]  of  [EN] ， [EN]  of  [EN] 。", "The plugin that provides this Source is not loaded; its configuration is kept as saved."],
			sourceEnable: ["[EN] [EN]  [EN] ：{name}", "Run Source: {name}"],
			addRow: [" [EN] ", "Add"],
			removeRow: [" [EN] ：{name}", "Remove: {name}"],
			sourceFilteredTitle: ["24  [EN] [EN] [EN]  [EN]  of  [EN] ", "Latest Triggers filtered in the last 24 hours"],
			sourceDroppedTitle: ["24  [EN] [EN] [EN]  of  [EN] ", "Not sent in the last 24 hours"],
			sourceDroppedHint: ["[EN][EN] [EN] [EN] of  [EN] ， [EN]  [EN] [EN][EN][EN][EN][EN][EN]，[EN] [EN] 。", "Their conversation can no longer receive them, or the Source no longer listens to it, so they are not sent."],
			sourceStatusIntro: ["[EN] [EN]  [EN]  [EN]  [EN]  [EN] [EN] [EN] 、 [EN]  24  [EN]  [EN]  [EN]  [EN]  of  [EN] ， [EN] [EN] [EN]  of  [EN] 。", "Whether each Source runs, the Triggers that arrived and were filtered in the last 24 hours, and why they were filtered."],
			sourceReceivedLabel: ["24  [EN]  [EN] ", "Arrived in 24 h"],
			sourceFilteredLabel: [" [EN] ", "Filtered"],
			sourceLatestLabel: [" [EN] ", "Latest"],
			advanced: [" [EN] ", "Advanced"],
			"sourceState.done": [" [EN] ", "Running"],
			"sourceState.ongoing": [" [EN] ", "Starting"],
			"sourceState.warning": [" [EN] ", "Pending"],
			"sourceState.error": [" [EN] ", "Failing"],
			sourceOpenSettings: [" [EN]  [EN] ", "Open settings"],
			"sourceState.setup": [" [EN] ", "Waiting for the deployment check"],
			setupFixLink: [" [EN] ", "Fix it"],
			"openSettingsOf.deployment": [" [EN] ", "Change it on Deployment"],
			loadEarlier: [" [EN]  of  [EN] ", "Load earlier Triggers"],
			subscribedTickets: [" [EN] [EN] [EN]  of  [EN] ", "Tickets subscribed to this Thread"],
			threadNotFound: ["[EN][EN][EN][EN] [EN]  [EN] 。", "Thread not found."],
			threadsNone: [" [EN]  of  [EN] 。", "No matching Threads."],
			threadLatest: [" [EN]  {time}", "Latest {time}"],
			threadCreated: [" [EN]  {time}", "Created {time}"],
			threadEvaluating: [" [EN] in progress", "Eval running"],
			pollFailed: [" [EN] failed：{error}", "Polling failed: {error}"],
			unsubscribe: [" [EN]  [EN] ", "Unsubscribe"],
			unsubscribeTitle: [" [EN]  [EN] ", "Unsubscribe"],
			unsubscribeConfirm: [" [EN] [EN]，“{title}” of  [EN]  [EN] [EN] [EN]  [EN] ，[EN] [EN]  [EN]  [EN]  [EN] 。", "New Triggers in \"{title}\" will stop fanning out to Tickets until the next accept or attach."],
			unsubscribePending: ["[EN] [EN]  [EN] ， [EN]  [EN] [EN][EN][EN] [EN]  Session。", "Unsubscribed; the receipt is waiting to reach the main Session."],
			openOriginal: [" [EN]  [EN] ", "Open original"],
			evaluatingBanner: [" [EN] in progress：{count}  [EN] ，{strength}，{deadline}  [EN] 。", "Eval running: {count} Triggers, {strength}, due {deadline}."],
			noTriggers: [" [EN]  of  [EN] 。", "No retained Triggers."],
			dispositionQueued: ["[EN] [EN] ， [EN] [EN] [EN] ", "Queued for Eval"],
			dispositionEvaluating: [" [EN] in progress", "Eval running"],
			dispositionFanout: [" [EN]  {count}  [EN]  [EN] ", "Fanned out to {count} Tickets"],
			dispositionDelivered: [" [EN]  [EN] ", "Delivered to Ticket"],
			dispositionDeliveredHint: ["[EN] [EN]  [EN]  [EN]  of  [EN] [EN][EN][EN][EN]， [EN] [EN] [EN]  [EN]  of executor，[EN] [EN] ， [EN] 。", "A person's follow-up on a Thread with a Ticket goes straight to the Ticket's Executor, with no Eval and no Decision."],
			handedBack: ["“{ticket}” of executor[EN][EN] [EN] [EN] [EN] ：{reason}", "The Executor of “{ticket}” handed it back for an Eval: {reason}"],
			inputHandedBack: ["[EN][EN] [EN] ：{reason}", "Handed back for an Eval: {reason}"],
			contextOnly: [" [EN] ", "Context only"],
			contextOnlyHint: ["executor[EN][EN][EN] [EN]  [EN] [EN] [EN] [EN]： [EN]  of  [EN] [EN] [EN]  [EN] ， [EN] ，[EN][EN][EN] [EN]  [EN]  of  [EN] 。", "The Executor follows this Thread only to stay informed: its messages reach the Ticket but grant nothing and resume no ended Ticket."],
			requeueAlready: ["[EN] [EN] [EN][EN] [EN]  [EN] [EN]。", "This Trigger is already in an Eval."],
			andMore: [" [EN]  {count}  [EN] ", " and {count} more"],
			newestFirst: ["[EN] [EN]  [EN]  [EN] ", "newest first"],
			openTicket: ["[EN] [EN] ", "Open Ticket"],
			tagFiltered: [" [EN] ：{reason}", "Filtered: {reason}"],
			threadDormantShort: [" [EN]  [EN] ", "Tickets ended"],
			threadPollFailed: [" [EN] failed", "Polling failed"],
			threadQueued: [" [EN]  {count}", "{count} queued"],
			threadSubscribed: ["subscribed", "Subscribed"],
			threadUnsubscribed: [" [EN] ", "Not subscribed"],
			fanoutTo: [" [EN] ", "Fans out to"],
			unsubscribeHint: [" [EN]  [EN] [EN]，[EN] [EN]  [EN]  of  [EN]  [EN] [EN] [EN]  [EN] ，[EN] [EN]  [EN]  [EN]  [EN] 。", "After unsubscribing, new Triggers here stop fanning out to Tickets until the next accept or attach."],
			"threadFilter.subscribed": [" [EN] ", "Subscribed"],
			"threadFilter.evaluating": [" [EN] [EN]", "Evaluating"],
			"threadFilter.recent": ["24  [EN] [EN][EN] [EN]  [EN] ", "New Triggers in 24 h"],
			"threadFilter.all": [" [EN]  [EN] ", "All Threads"],
			triggerIntro: [" [EN]  [EN]  [EN] [EN]； [EN]  [EN] [EN] [EN] [EN] [EN] 、[EN] [EN]  [EN] [EN]。", "Triggers grouped by Thread; the Thread decides which Tickets they fan out to and which Eval handles them."],
			threadDecisions: ["[EN] [EN]  [EN]  of  [EN]  · {count}", "Decisions in this Thread · {count}"],
			policyVersionHint: [" [EN] [EN] [EN]  [EN] 、[EN] [EN] [EN] of  [EN]  [EN]  [EN]  of  [EN] [EN] [EN] ； [EN] ，[EN] [EN] in progress of  [EN] 。[EN] [EN]  [EN] [EN] [EN] [EN] of  [EN] 。", "The rules, the Policy on each Source and the accept mode of Eval make up the Policy version; any change makes a new version and notifies open Tickets. Each Ticket records the version it was accepted under."],
			syncNeedsSave: ["[EN] [EN]  [EN] [EN] [EN] ， [EN] 。", "Save or discard your changes before syncing."],
			acceptMode: [" [EN] [EN]", "Accept mode"],
			"modeOption.off": ["[EN][EN] [EN]  of  [EN] ，[EN] [EN] [EN] [EN] ", "Only explicit requests are handled; other Triggers are not evaluated"],
			"modeOption.observe": [" [EN] [EN] [EN] [EN] [EN]  [EN] ，[EN][EN] [EN] ", "Other Triggers are evaluated and Assessments recorded, but nothing is accepted"],
			"modeOption.auto": ["[EN] [EN] [EN] [EN] [EN] [EN] ", "Other Triggers that match a rule are accepted"],
			rulesHint: [" [EN] 、[EN] [EN] [EN]， [EN]  of  [EN] [EN] [EN] [EN] PR。 [EN] ，[EN] [EN] [EN] [EN] [EN][EN] [EN] 。", "State what to accept and what to ignore, and optionally who reviews the PRs of Tickets accepted under the rule. Several matches accept once; conflicts or ambiguity accept nothing."],
			addRule: [" [EN]  [EN] ", "Add rule"],
			rulesEmpty: [" [EN]  [EN] ，[EN][EN] [EN] [EN] [EN] 。", "No rules; nothing is accepted proactively."],
			ruleName: [" [EN] ", "Rule name"],
			ruleInstruction: [" [EN]  [EN] ", "Acceptance condition"],
			ruleInstructionPlaceholder: [" [EN] ： [EN] [EN] [EN]  [EN] [EN] of [EN] [EN] ；[EN] [EN]  [EN] [EN]。", "For example: explicit requests to fix broken links in existing docs; no new product promises."],
			ruleEnable: [" [EN] ：{name}", "Enable rule: {name}"],
			newRule: [" [EN] ", "New rule"],
			duplicate: [" [EN] ", "Duplicate"],
			copySuffix: ["  [EN] ", " copy"],
			evalTimeout: ["[EN] [EN]  [EN]  [EN]  /  [EN] ", "Eval time limit / seconds"],
			evalTimeoutHint: [" [EN]  Session  [EN]  [EN] [EN] [EN] 。 [EN] [EN][EN] [EN]  [EN] ，[EN][EN] [EN] [EN] [EN]  [EN] 。", "The main Session reads context and assesses. When time runs out the Eval is unavailable and later Triggers are evaluated again."],
			evalIntro: [" [EN]  [EN] [EN] [EN]  [EN]  [EN] [EN] [EN] [EN]： [EN] [EN] of  [EN] [EN] [EN]  [EN] 、 [EN]  [EN]  [EN]  [EN] 。", "Eval decides whether a batch of Triggers becomes work: whether inferred candidates may be accepted, the time limit, and the assessor model."],
			evalSettings: [" [EN]  [EN] ", "Eval settings"],
			policyIntro: [" [EN]  [EN]  of  [EN] ： [EN]  [EN] ， [EN] [EN][EN] [EN] [EN] [EN]  [EN] [EN]。 [EN]  of  [EN] ，[EN] [EN] in progress of  [EN] 。", "The rules Eval follows: the accept rules, and who may originate work on each Source. A change makes a new Policy version and notifies open Tickets."],
			assessorModel: [" [EN] ", "Assessor model"],
			assessorModelHint: [" [EN]  Session  of  [EN] ， [EN] 。 [EN]  of  [EN]  Session， [EN]  Session  [EN] 。", "Model of the main Session, which assesses and routes. Applies to a newly created main Session; existing Sessions keep their choice."],
			ruleLabel: [" [EN] ", "Rules"],
			"decisionFilter.work": [" [EN] and [EN] ", "Accept and reopen"],
			"decisionFilter.stop": [" [EN] ", "Stopped"],
			"decisionFilter.ignore": [" [EN] ", "Ignored"],
			"decisionFilter.unavailable": [" [EN] ", "Unavailable"],
			"decisionFilter.all": [" [EN] ", "All"],
			lastDayOnly: ["[EN] [EN]  24  [EN]  [EN]  of  [EN]  ✕", "Triggers from the last 24 hours only ✕"],
			evalStatusIntro: [" [EN]  [EN]  [EN] [EN] [EN] [EN][EN] of  [EN] ， [EN] 。", "The Decisions Eval made on Triggers under the Policy, each with its reason."],
			policyPerSource: [" [EN] [EN] [EN] [EN]", "On each Source"],
			policyPerSourceHint: [" [EN]  [EN] [EN] [EN]  [EN] [EN] of  [EN] ： [EN] passed[EN] [EN]  [EN]  [EN] [EN]， [EN] [EN] [EN]  [EN] [EN] of  [EN] ；[EN][EN] [EN] [EN][EN][EN][EN][EN]。[EN] [EN] [EN] [EN] [EN] [EN] [EN] [EN]  of account， [EN]  [EN]  [EN] [EN]。", "The Policy's part on each Source: who may originate work through it, in that Source's own identities, with no mapping between Sources. To tell the agents a person's account on each Source, write it in the prompts."],
			explicitRequest: [" [EN]  of  [EN] ", "Explicit request"],
			admission: [" [EN] ", "Admission"],
			admissionHint: ["[EN] [EN]  [EN] [EN]， [EN]  of [EN] [EN] [EN] [EN]  of  [EN] 、 [EN]  of  [EN] ， [EN] [EN] [EN] 。 [EN] [EN] [EN]  [EN] [EN] of  [EN] 。[EN] [EN] 。", "For each receiving scope, whose messages are explicit requests, inferred candidates, or ignored. The rows come from the receiving scopes in the Source settings. Part of the Policy version."],
			admissionScope: [" [EN] ", "Receiving scope"],
			admissionListed: [" [EN] ", "On the list"],
			admissionUnlisted: [" [EN] ", "Not on the list"],
			admissionAddressed: [" [EN] [EN] [EN] ", "Addresses the agent"],
			admissionUnaddressed: [" [EN]  @", "No mention"],
			admissionNotReceived: ["[EN] [EN]  [EN] [EN][EN][EN][EN][EN] [EN] ", "This scope does not receive these messages"],
			"admissionCell.listedUnaddressed": [" [EN]  ·  [EN]  @", "On the list · no mention"],
			"admissionCell.unlistedAddressed": [" [EN]  ·  [EN] [EN] [EN] ", "Not on the list · addresses the agent"],
			"admissionCell.unlistedUnaddressed": [" [EN]  ·  [EN]  @", "Not on the list · no mention"],
			"admissionValue.explicit": [" [EN]  of  [EN] ", "Explicit request"],
			"admissionValue.inferred": [" [EN]  of  [EN] ", "Inferred candidate"],
			"admissionValue.ignore": [" [EN] ", "Ignore"],
			admissionAnyoneWarning: ["[EN] [EN]  [EN] [EN][EN][EN] [EN] [EN] [EN] [EN][EN][EN] [EN] [EN]", "Anyone here who addresses the agent can originate work directly"],
			admissionFootnote: ["「 [EN]  of  [EN] 」 [EN]  [EN] [EN] [EN] ：[EN] [EN]  [EN] [EN] [EN] 。 [EN]  [EN]  of  [EN] [EN] of  [EN] 。 [EN]  of  [EN] ， [EN]  of in progress [EN]  of  [EN] 。", "Inferred candidates follow the accept mode and are ignored when it is off. Follow-ups on Threads that have Tickets do not use this table. Weakening a cell revokes the Mandates of open Tickets accepted under it."],
			syncDone: ["[EN] [EN] [EN]", "Last synced"],
			evalRecordsPaused: [" [EN] ： [EN]  of  [EN] [EN][EN] [EN] ，[EN][EN][EN][EN] [EN] 。", "Processing is paused: new Triggers are recorded but not evaluated."],
			resumeWhere: [" [EN]  [EN]  [EN] [EN] [EN] ", "Resume in the Execution status"],
			"outcome.completed": [" [EN] ", "Completed"],
			"outcome.merged": ["PR merged", "Pull request merged"],
			"outcome.closed": ["PR closed（unmerged）", "Pull request closed unmerged"],
			"outcome.dropped": [" [EN] ", "Nothing to do"],
			"outcome.stopped": ["[EN][EN] [EN] ", "Stopped by a person"],
			"assignment.pending": [" [EN] ", "Pending"],
			"assignment.running": [" [EN] ", "Running"],
			"assignment.ended": [" [EN] ", "Ended"],
			"report.queued": [" [EN] ", "queued"],
			"report.running": [" [EN] ", "running"],
			"report.progress": [" [EN] ", "progress"],
			"report.waiting": [" [EN] [EN]", "waiting"],
			"report.ready": [" [EN] ", "ready"],
			"report.blocked": [" [EN] ", "blocked"],
			"report.failed": ["failed", "failed"],
			"report.dropped": [" [EN] ", "no action needed"],
			"report.completed": [" [EN] ", "completed"],
			"report.merged": ["merged", "merged"],
			"report.closed": ["PR closed", "PR closed"],
			"report.stopped": ["[EN] [EN] ", "stopped"],
			"report.open": ["in progress", "open"],
			"input.trigger": [" [EN] ", "Trigger"],
			"input.policy-changed": [" [EN] ", "Policy change"],
			"input.reopen": [" [EN] ", "Reopened"],
			"input.resumed": [" [EN] ： [EN] [EN][EN][EN][EN] [EN]  [EN] ", "Resumed by a new message on its thread"],
			"input.text": ["dsh-superagent  [EN] ", "dsh-superagent note"],
			"input.note": [" [EN]  Session  of  [EN] ", "Orchestrator note"],
			attentionPrefix: ["[EN][EN][EN] [EN] ：", "Attention: "],
			stopConfirmTitle: [" [EN]  [EN] ", "Stop Ticket"],
			stopConfirm: [" [EN] “{title}”？[EN] [EN]  [EN] [EN]，Session  [EN]  [EN]  [EN] [EN]； [EN] [EN] [EN] ，[EN][EN] [EN] [EN] of  [EN] [EN] [EN] [EN]，[EN] [EN] [EN] [EN]  [EN] 。", "Stop \"{title}\"? Its current Assignment ends; its Session and directory stay. Stopping withdraws its Mandate: later messages on its Threads do not resume it, and continuing needs a new accept."],
			endedAt: ["{time} {outcome}：{reason}", "{time} {outcome}: {reason}"],
			assignmentNumber: [" [EN]  {number}  [EN]  [EN] ", "Assignment {number}"],
			inputDelivered: [" [EN] ", "Delivered"],
			inputPausedHint: [" [EN]  [EN] ： [EN] ， [EN] [EN] [EN] ", "Undelivered: processing is paused; delivery resumes with it"],
			inputWaitingHint: [" [EN]  [EN] ： [EN] [EN] [EN] [EN] [EN] ", "Undelivered: waiting for the Assignment to run"],
			inputRetryHint: [" [EN]  [EN] ： [EN] ， [EN] ", "Undelivered: delivery is retried until it succeeds"],
			deliveryFailedPrefix: [" [EN] failed：", "Delivery failed: "],
			subscribedThreads: [" [EN]  of  [EN] ", "Subscribed Threads"],
			answerIn: [" [EN] {source} [EN] ", "Answer in {source}"],
			ticketNotFound: ["[EN][EN][EN][EN] [EN]  [EN] 。", "Ticket not found."],
			identifiers: [" [EN] ", "Identifiers"],
			"basis.admission": [" [EN] ", "Admission"],
			"basis.followup": [" [EN] [EN][EN][EN]", "Follow-up in Thread"],
			"basis.observation": ["[EN] [EN]  [EN]  of  [EN] ", "Chat receiving all messages"],
			"basis.bot": [" [EN]  of  [EN] ", "Listed bot"],
			"basis.mode": [" [EN] [EN]", "Accept mode"],
			"basis.rules": ["[EN][EN] [EN] ", "Matched rules"],
			"basis.legacyAuthority": [" [EN] ", "Legacy authority"],
			"legacy.explicit_mention": ["@  [EN] ", "Mention"],
			"legacy.proactive_rule": [" [EN] [EN] [EN] ", "Proactive rule"],
			"legacy.thread_followup": [" [EN] [EN][EN][EN]", "Thread follow-up"],
			ruleMatched: ["{rule} ·  [EN] ：{reason}", "{rule} · matched: {reason}"],
			ruleUnmatched: ["{rule} · [EN] [EN] ：{reason}", "{rule} · not matched: {reason}"],
			directionLine: [" [EN] ：{intent}； [EN] ：{basis}；{design}", "Implementation intent: {intent}; target: {basis}; {design}"],
			intentYes: ["[EN] [EN] ", "established"],
			intentNo: [" [EN]  [EN] ", "not established"],
			"targetBasis.specified": ["[EN] [EN] [EN]", "specified"],
			"targetBasis.existing-standard": [" [EN] ／[EN][EN][EN][EN][EN] [EN] ", "existing standard or verified correct state"],
			"targetBasis.undetermined": ["[EN] [EN] [EN]", "undetermined"],
			designNeeded: [" [EN] ／ [EN] ", "a product or design decision remains"],
			designNotNeeded: ["[EN] [EN] [EN]", "no new design decision"],
			directionEvidence: [" [EN] ：{evidence}", "Evidence: {evidence}"],
			maxWorkers: ["[EN] [EN]  [EN] [EN]", "Concurrent Tickets"],
			maxWorkersHint: [" [EN]  of  [EN]  [EN]  [EN] [EN]。", "Tickets beyond the limit wait in a queue."],
			"basis.sender": [" [EN] ", "Sender"],
			"basis.addressed": [" [EN] [EN][EN][EN]", "Addressed by"],
			"addressed.mention": ["@  [EN] ", "Mention"],
			"addressed.direct": ["private chat", "Direct message"],
			executorIntro: ["executor [EN]  [EN] ：[EN] [EN]  [EN] [EN] [EN] executor Session  [EN]  [EN]  [EN] 。", "The Executor runs Assignments: one Executor Session and directory per Ticket."],
			executorModel: ["executor [EN] ", "Executor model"],
			executorModelHint: [" [EN]  of executor Session， [EN]  Session  [EN] 。 [EN]  DSH  [EN] 。", "Applies to new Executor Sessions; existing Sessions keep their choice. Leave empty to inherit the DSH default."],
			assignmentReportShort: [" [EN] ：{state}", "Report: {state}"],
			assignmentSpan: ["{from} → {to}", "{from} → {to}"],
			inputUndelivered: [" [EN]  [EN] ", "Undelivered"],
			mandateDetails: [" [EN]  [EN] ", "Mandate details"],
			now: ["[EN] [EN] ", "now"],
			stopHint: [" [EN] [EN][EN] [EN]  [EN] [EN]，Session  [EN]  [EN]  [EN] [EN]； [EN] [EN] [EN] ，[EN][EN] [EN] [EN] of  [EN] [EN] [EN] [EN]，[EN] [EN] [EN] [EN]  [EN] 。", "Stopping ends the current Assignment; its Session and directory stay. Stopping withdraws its Mandate: later messages on its Threads do not resume it, and continuing needs a new accept."],
			idleHint: ["executor[EN][EN][EN] [EN] [EN]， [EN] ；[EN][EN] [EN]  [EN]  of  [EN] [EN] [EN]  [EN] [EN][EN]。", "The Executor ended its turn without asking anything; a new Trigger on a subscribed Thread resumes it."],
			"stage.answer": ["[EN] [EN] ", "Awaiting answer"],
			"stage.review": [" [EN] ", "Awaiting review"],
			"stage.blocked": [" [EN]  [EN] ", "Blocked"],
			"stage.failed": [" [EN] failed", "Failed"],
			"stage.delivery": [" [EN]  [EN]  [EN] ", "Input undelivered"],
			"stage.queued": [" [EN] [EN]", "Queued"],
			"stage.working": [" [EN] ", "Working"],
			"stage.idle": [" [EN] [EN] [EN]  [EN] ", "Waiting for a Trigger"],
			deliveredInputs: [" [EN]  of  [EN]  · {count}", "Delivered Inputs · {count}"],
			endedAtShort: ["{time} {outcome}", "{time} {outcome}"],
			legacyAssignment: ["[EN] [EN] ", "Original brief"],
			legacyScopeShort: [" [EN]  [EN] （ [EN] ）", "Not recorded (legacy import)"],
			retry: [" [EN] ", "Retry"],
			failedPrefix: ["failed：", "Failed: "],
			blockedPrefix: [" [EN] ：", "Blocked: "],
			retryConfirm: [" [EN] “{title}”[EN][EN] [EN]  [EN] [EN][EN] [EN]  [EN] ？ [EN]  [EN]  [EN] [EN][EN]。", "End the current Assignment of \"{title}\" and start a new one? Mandate and Subscriptions stay."],
			retryTitle: [" [EN]  [EN] ", "Retry Ticket"],
			undeliveredInputs: [" [EN]  [EN]  of  [EN] ", "Undelivered Inputs"],
			executionStatusIntro: ["executor of  [EN] ， [EN] [EN] [EN]  [EN]  [EN]  [EN] [EN] of  [EN] 。", "The Executor's state, and the Tickets grouped by who they wait on."],
			ticketUndeliveredLabel: [" [EN]  [EN] ", "Undelivered"],
			ticketMandateLabel: [" [EN] ", "Mandate"],
			ticketActorLabel: [" [EN] ", "From"],
			ticketUpdatedLabel: ["[EN] [EN] ", "Updated"],
			executionDirectory: [" [EN]  [EN]  of  [EN] ", "Ticket directory root"],
			executionDirectoryDefault: [" [EN]  {root}", "Empty uses {root}"],
			executionDirectoryEmpty: [" [EN] ： [EN] ", "Empty: the default directory"],
			openThread: [" [EN]  {source}  [EN] ", "Open on {source}"],
			executionDirectoryHint: ["[EN] [EN]  [EN]  [EN]  [EN] [EN][EN] of  [EN] ， [EN]  [EN] [EN][EN][EN][EN]；executor Session working within it。[EN][EN] [EN]  [EN] [EN] [EN] ，[EN] [EN] [EN]。", "Each Ticket gets its own directory here, named by its short name, where its Executor Session works. This separates Tickets by directory only; it is not a security boundary."],
			prepareCommand: [" [EN] ", "Prepare command"],
			prepareCommandHint: [" [EN]  [EN]  of  [EN] [EN] [EN] ， [EN]  [EN] [EN] [EN]  sh [EN] [EN] [EN] [EN] ， [EN]  [EN]  of  [EN]  [EN] [EN] of  [EN] ， [EN]  [EN]  git worktree  [EN]  $DSH_SUPERAGENT_DIR。 [EN] [EN] [EN] [EN] [EN] 。failed[EN] [EN] [EN]failed， [EN]  of  [EN] 。", "Runs once with sh in the root before a new Ticket's directory exists, with the execution environment's variables as its environment, for example to check a repository out to $DSH_SUPERAGENT_DIR with git worktree. Leave it empty for an empty directory. A failure fails the Ticket with the command's output."],
			prepareCommandEmpty: [" [EN] ：[EN] [EN] ", "Empty: an empty directory"],
			blockedCommands: [" [EN]  of  [EN] ", "Blocked commands"],
			blockedCommandsHint: ["executor Session  [EN] [EN][EN] [EN] [EN][EN][EN]failed， [EN]  [EN]  [EN]  [EN] [EN]account [EN]  of  CLI。 [EN]  of  [EN] ， [EN] ，[EN] [EN] [EN] [EN] [EN]。gh、git、lark-cli  [EN] 。", "Command names that fail when an Executor Session calls them, such as a CLI signed in to your own account. Only calls by name fail; an absolute path still runs, so this is not a security boundary. gh, git and lark-cli cannot be blocked."],
			blockedCommandsNone: [" [EN] ； [EN] ", "Separated by spaces; none"],
			environmentIntro: ["executor [EN] [EN] [EN] [EN] [EN]  [EN] [EN] [EN] ，[EN] [EN] [EN] [EN] 、[EN] [EN]  [EN] 。 [EN]  [EN]  [EN]  [EN] [EN]，executor Session  [EN] [EN][EN][EN][EN][EN][EN] [EN]  [EN] 。 [EN] [EN] of  [EN]  of  [EN]  [EN] [EN][EN][EN] of  [EN] ，[EN] [EN]  [EN]  of [EN] [EN] [EN]； [EN] 。[EN][EN] [EN]  [EN]  [EN] 。", "The Executor and the Sources register variables with the execution environment, each with a key, a value and a description. The prepare command reads them as environment variables, and the Executor Session reads them with their descriptions in its instructions. A Ticket's own values follow from its directory and the Trigger that started it; the others are the deployment's current values. None holds a credential. Only the management page can change these settings."],
			environmentVariables: [" [EN]  of  [EN] ", "Available variables"],
			environmentPick: [" [EN] [EN] [EN] [EN][EN][EN][EN] [EN] 。", "Choose a key to insert it into the prepare command."],
			environmentKey: [" [EN] ", "Key"],
			environmentDescription: [" [EN] ", "Description"],
			environmentOwner: [" [EN] ", "Registered by"],
			executorRunning: ["executor [EN] ", "Executor running"],
			pauseProcessing: [" [EN] ", "Pause processing"],
			pauseProcessingConfirm: [" [EN] ， [EN] [EN] [EN]  [EN] ，[EN] [EN]  of  [EN] 、 [EN] 、 [EN] ，[EN] [EN] 。", "While paused, Sources keep recording Triggers, but no Evals or Assignments start and no replies are sent until processing resumes."],
			processingPaused: [" [EN] ", "Processing paused"],
			"ticketFilter.open": ["in progress", "Open"],
			"ticketFilter.person": [" [EN] ", "Pending"],
			"ticketFilter.working": [" [EN] ", "Working"],
			"ticketFilter.idle": [" [EN] [EN] [EN]  [EN] ", "Waiting for a Trigger"],
			"ticketFilter.ended": [" [EN] ", "Ended"],
			policyVersionUnrecorded: [" [EN]  of  [EN]  [EN] [EN] [EN]  [EN]  {version}： [EN]  of  [EN] 、[EN] [EN] [EN][EN][EN] of  [EN]  [EN] [EN][EN] of  [EN] 。", "The recent saves do not include Policy version {version}: an older save, the settings at the first start, or older data made it."],
			defaultModel: ["DSH [EN] [EN] [EN]：{model}", "DSH default: {model}"],
			defaultModelUnavailable: ["DSH [EN] [EN] [EN] [EN] ", "DSH default model unavailable"],
			modelProvider: [" [EN] [EN]", "Provider"],
			modelName: [" [EN] ", "Model"],
			modelEffort: [" [EN] （ [EN] ）", "Reasoning effort (optional)"],
			modelInherit: [" [EN]  DSH  [EN] ", "Inherit the DSH default"],
			modelEffortDefault: [" [EN] [EN]", "Model default"],
			modelCatalogError: ["[EN] [EN] [EN]， [EN]  of  [EN] [EN] [EN]  [EN] ：{error}", "Model suggestions are unavailable; known Provider and Model names still work: {error}"],
			historyIntro: ["[EN] [EN]  [EN] [EN][EN][EN]；[EN] [EN]  of  [EN] （ [EN]  [EN] 、[EN] [EN] [EN] of  [EN] 、 [EN] [EN]） [EN] in progress of  [EN] 。", "Each save is one entry; saves that change the Policy version (rules, the Policy on each Source, accept mode) notify open Tickets."],
			historyItem: [" [EN]  {revision}  [EN]  [EN]  · {source}", "Save {revision} · {source}"],
			historyPolicyChanged: ["[EN][EN] [EN]  {version}", "New Policy version {version}"],
			historyNoBaseline: ["[EN][EN] [EN]  [EN]  [EN]  [EN]  [EN] ， [EN] 。", "The previous revision was not recorded; nothing to compare."],
			historyNoChanges: ["[EN] [EN]  [EN]  [EN]  [EN]  [EN] 。", "No change to current settings."],
			historyNotified: ["[EN] [EN]  [EN] [EN] {count}  [EN] in progress of  [EN] ：{titles}", "Policy change notified {count} open Tickets: {titles}"],
			historyEmpty: ["[EN] [EN]  [EN]  of  [EN] ；[EN] [EN]  [EN] [EN][EN][EN] [EN] 。", "No revisions recorded yet; history starts with the next save."],
			"change.mode": [" [EN] [EN]：{from} → {to}", "Accept mode: {from} → {to}"],
			"change.timeout": [" [EN]  [EN] ：{from} → {to}  [EN] ", "Eval time limit: {from} → {to} s"],
			"change.ruleAdded": [" [EN]  [EN] ：{name}", "Rule added: {name}"],
			"change.ruleRenamed": [" [EN] [EN][EN]：{from} → {to}", "Rule renamed: {from} → {to}"],
			"change.ruleInstruction": [" [EN]  [EN]  [EN] ：{name}", "Rule condition changed: {name}"],
			"change.ruleEnabled": [" [EN]  [EN] ：{name}", "Rule enabled: {name}"],
			"change.ruleDisabled": [" [EN] [EN] [EN] ：{name}", "Rule disabled: {name}"],
			"change.ruleRemoved": [" [EN]  [EN] ：{name}", "Rule removed: {name}"],
			"change.paused": [" [EN] ", "Processing paused"],
			"change.resumed": [" [EN] ", "Processing resumed"],
			"change.maxWorkers": ["[EN] [EN]  [EN] [EN]：{from} → {to}", "Concurrent Tickets: {from} → {to}"],
			"change.executionDirectory": [" [EN]  [EN]  of  [EN] ：{from} → {to}", "Ticket directory root: {from} → {to}"],
			"change.prepareCommand": [" [EN] ", "Prepare command"],
			"change.blockedCommands": [" [EN]  of  [EN] ：{from} → {to}", "Blocked commands: {from} → {to}"],
			configHistory: [" [EN] ", "Configuration history"],
			"change.evalModel": [" [EN] ", "Assessor model"],
			"change.executorModel": ["executor [EN] ", "Executor model"],
			"change.sourceEnabled": [" [EN]  [EN] ：{source}", "Source enabled: {source}"],
			"change.sourceDisabled": ["[EN] [EN]  [EN] ：{source}", "Source disabled: {source}"],
			"change.sourceAdmission": ["{source} ·  [EN]  [EN] ", "{source} · admission changed"],
			"change.sourceField": ["{source} · {field}：{from} → {to}", "{source} · {field}: {from} → {to}"],
			"change.sourceRowsAdded": ["{source} · {field}  [EN] ：{items}", "{source} · {field} added: {items}"],
			"change.sourceRowsRemoved": ["{source} · {field}  [EN] ：{items}", "{source} · {field} removed: {items}"],
			"change.sourceRowsChanged": ["{source} · {field}  [EN] ：{items}", "{source} · {field} changed: {items}"],
			draftRestored: [" [EN]  [EN]  · [EN] [EN]  [EN] ", "Unsaved · draft restored"],
			draftKept: [" [EN]  [EN]  ·  [EN] ", "Unsaved · draft kept"],
			draftFailed: [" [EN] ，[EN] [EN] [EN][EN][EN][EN]：{error}", "Could not keep the draft; save before leaving: {error}"],
			save: [" [EN] ", "Save"],
			discard: ["[EN] [EN] ", "Discard changes"],
			saveConflict: [" [EN] [EN] [EN] [EN] [EN] ， [EN]  of  [EN] ； [EN] [EN] [EN]  [EN]  of  [EN]  [EN] [EN]。", "Settings changed elsewhere, including items you changed too; saving keeps your version of them."],
			saveMerged: [" [EN] [EN] [EN] [EN] [EN] ， [EN]  of  [EN] merged[EN][EN] [EN]  [EN] ；[EN][EN][EN] [EN] 。", "Settings changed elsewhere; your changes are merged onto the latest version. Check them, then save."],
			saveRebasing: ["[EN] [EN] [EN] [EN] ， [EN] [EN] [EN]  [EN] …", "Changed elsewhere; reading the latest version…"],
			invalidSettings: [" [EN] ：{fields}", "Invalid fields: {fields}"],
			"settingsGroup.source": [" [EN] ", "Sources"],
			"settingsGroup.eval": [" [EN] ", "Eval"],
			"settingsGroup.execution": [" [EN] ", "Execution"],
			"settingsGroup.prompts": [" [EN] ", "Prompts"],
			"settingsGroup.deployment": [" [EN] ", "Deployment"],
			unsetValue: [" [EN]  [EN] ", "not set"],
			promptChanges: ["{count} [EN] [EN] ", "{count} changes"],
			unsaved: [" [EN]  [EN] ", "Unsaved"],
			promptsDraftVersion: [" [EN]  [EN]  · [EN] [EN]  {revision}", "Unsaved · based on version {revision}"],
			"promptPart.runtime/admission": [" [EN]  Session  [EN] [EN]", "Main Session accept constraints"],
			"promptPart.runtime/policy": [" [EN] and [EN]  of  [EN] ", "Policy and enabled rules"],
			"promptPart.runtime/handoff/orchestrator": [" [EN] [EN]and [EN] （ [EN]  Session）", "Ticket handoff and human confirmation (main Session)"],
			"promptPart.runtime/handoff/worker": [" [EN] [EN]and [EN] （executor）", "Ticket handoff and human confirmation (Executor)"],
			"promptPart.runtime/policy/none": [" [EN] （ [EN]  [EN]  of  [EN] [EN]）", "Policy (when no rule is enabled)"],
			"promptPart.skill/feishu": ["Feishu [EN] ", "Feishu skill"],
			"promptPart.skill/github": ["GitHub  [EN] ", "GitHub skill"],
			"promptPart.runtime/environment": [" [EN]  [EN] ", "Execution environment"],
			promptViewEdit: [" [EN] ", "Edit"],
			promptViewFull: ["[EN] [EN] ", "Full prompt"],
			promptViewHistory: [" [EN] ", "History"],
			promptSections: [" [EN]  [EN] [EN]", "Prompt sections"],
			promptTeamGroup: [" [EN] ", "Team agreements"],
			promptSkillsGroup: [" [EN] ", "Skills"],
			"promptPartHint.communication": ["[EN][EN] [EN] [EN]、 [EN]  of  [EN] 、GitHub  [EN] 、Review  of  [EN] and review bot", "When to notify people, how messages read, the GitHub first line, review replies and review bots"],
			"promptPartHint.scope": [" [EN] [EN][EN][EN]、 [EN] ", "When a Ticket goes on, and when it stops with a draft"],
			"promptPartHint.delivery": ["PR  [EN] 、auto merge [EN] 、 [EN] ", "PR evidence, the auto-merge condition, the commit author"],
			"promptReadBy.both": [" [EN]  Session  [EN] executor Session  [EN] 。", "The main Session and Executor Sessions read it."],
			"promptReadBy.skill": ["Session  [EN] 。", "Sessions load it by name when they need it."],
			"promptReadBy.orchestrator": [" [EN]  [EN]  Session  [EN] 。", "Only the main Session reads it."],
			"promptReadBy.worker": [" [EN] executor Session  [EN] 。", "Only Executor Sessions read it."],
			promptBuiltInGroup: [" [EN] ", "Built-in parts"],
			promptTemplateHint: ["[EN] [EN] [EN]： [EN]  {placeholders}， [EN] 。", "A template: keep the placeholders {placeholders}, which the system fills in."],
			promptDefaultUpdated: [" [EN] [EN][EN] [EN] ", "Default updated"],
			promptDefaultUpdatedHint: [" [EN]  of  [EN] ， [EN]  of  [EN] 。", "An upgrade changed the default of this part; your text stays as it is."],
			promptDefaultUpdatedKnown: ["[EN][EN] [EN]  [EN]  of  [EN] 。", "Below is how the default changed."],
			promptDefaultUpdatedUnknown: ["[EN] [EN]  [EN]  [EN]  [EN] [EN] of  [EN] ；[EN][EN] [EN]  [EN]  of  [EN] and [EN]  [EN]  of  [EN] 。", "The default you edited from was not recorded; below, your text against the new default."],
			promptRemovedParts: ["[EN] [EN] [EN] [EN] [EN] [EN] [EN][EN] [EN] [EN]， [EN]  [EN] [EN] [EN]  of  [EN] [EN][EN] [EN] ，[EN] [EN]  [EN] [EN] [EN] ：{parts}", "This version no longer has these parts; your text for them is unused and goes at the next save: {parts}"],
			promptKeepMine: [" [EN]  of  [EN] ", "Keep my text"],
			promptTakeDefault: ["[EN] [EN]  [EN]  of  [EN] ", "Use the new default"],
			promptFullState: [" [EN]  {count}  [EN]  · {chars}  [EN]  · {state}", "{count} sections · {chars} characters · {state}"],
			promptCopyAll: [" [EN] [EN]", "Copy all"],
			promptChanged: [" [EN] ", "Changed"],
			promptCompare: [" [EN] ", "Compare with"],
			promptCompareSaved: ["and [EN]  [EN] ", "Against saved"],
			promptCompareDefault: ["and [EN] ", "Against defaults"],
			promptBuiltInFolded: [" [EN] [EN] [EN]  [EN] [EN][EN]， [EN] and [EN] 。", "Generated from the current settings; not compared."],
			promptSameAsSaved: ["and [EN]  [EN] 。", "Same as saved."],
			promptSameLines: ["…  [EN]  of  {count}  [EN]  …", "… {count} unchanged lines …"],
			copied: ["[EN] [EN] ", "Copied"],
			promptPartTeam: [" [EN] ", "Team agreement"],
			promptPartFixed: [" [EN] ", "Built in"],
			promptPartGenerated: [" [EN]  ·  [EN] [EN] [EN]  [EN] [EN][EN]", "Built in · from the current settings"],
			"promptPart.communication": [" [EN] ", "Communication"],
			"promptPart.scope": [" [EN]  [EN] ", "Ticket scope"],
			"promptPart.delivery": [" [EN] ", "Delivery requirements"],
			"promptPart.legacy": ["[EN] [EN]  of  [EN] （[EN][EN] [EN]  [EN]  [EN] [EN][EN] of  [EN] ）", "A complete configuration of an earlier version (loading it gives the built-in text and its skills)"],
			"promptPart.runtime/shared": [" [EN] [EN][EN][EN]", "Shared rules"],
			"promptPart.runtime/orchestrator": [" [EN]  Session  [EN] ", "Main Session role"],
			"promptPart.runtime/worker": ["executor [EN] ", "Executor role"],
			"promptPart.runtime/subscriptions": [" [EN] ", "Subscriptions"],
			"promptPart.runtime/replies": [" [EN] and [EN] ", "Replies and acknowledgements"],
			"promptPart.runtime/dispatch": [" [EN] ", "Routing"],
			"promptPart.runtime/work": [" [EN] ", "Execution"],
			promptViews: [" [EN] ", "View"],
			promptBody: ["Markdown  [EN] ", "Markdown"],
			promptResetSection: [" [EN] [EN] [EN]  [EN] ", "Restore this section default"],
			promptPreviewTarget: [" [EN] ", "Preview target"],
			promptPreviewDraft: [" [EN]  [EN]  [EN] ", "unsaved draft"],
			promptPreviewSaved: [" [EN]  {revision}", "version {revision}"],
			promptEditSource: [" [EN] [EN] [EN] ", "Edit section"],
			promptHistoryHint: [" [EN] ：[EN] [EN] [EN] [EN] [EN] [EN] [EN] [EN] ； [EN] [EN][EN][EN]。", "Loading replaces the whole draft: the three team sections and the team skills; nothing changes until you save."],
			promptHistoryItem: [" [EN]  {revision} · {time} · {source}", "Version {revision} · {time} · {source}"],
			promptHistoryInitial: ["[EN] [EN] ", "initial"],
			promptHistoryChanged: [" [EN]  [EN] ：{parts}", "Changed: {parts}"],
			promptHistoryNone: ["[EN] [EN]  [EN] [EN][EN][EN] [EN] ", "Initial version or no content change"],
			promptOlder: ["[EN][EN] [EN] ", "Older versions"],
			promptRestore: ["[EN][EN] [EN]  [EN] [EN] [EN] ", "Load this version into the draft"],
			promptDefaults: ["[EN] [EN] [EN] [EN] ", "Load all defaults into the draft"],
			promptDraftFromHistory: ["[EN] [EN] [EN] [EN]  [EN]  {revision}； [EN] [EN] [EN]  [EN]  [EN] ", "Draft loaded from version {revision}; saving creates a new version"],
			promptDraftFromDefaults: ["[EN] [EN] [EN][EN] [EN]  [EN] ", "Draft loaded from the current plugin defaults"],
			promptDraftSectionReset: ["[EN] [EN] [EN] [EN]  [EN] ：{part}", "Restored the default of: {part}"],
			promptAddSkill: [" [EN] [EN][EN][EN] [EN] ", "Add a custom skill"],
			promptSkillName: [" [EN] ， [EN]  testing", "Name, e.g. testing"],
			promptAddSkillAction: [" [EN] [EN] [EN] ", "Add to draft"],
			promptSkillNameInvalid: [" [EN]  [EN] [EN][EN][EN]， [EN] 、[EN][EN] [EN] [EN] [EN] ， [EN] [EN] [EN] 。", "Skill names must be unique, start with a letter, and use lowercase letters, digits and hyphens."],
			promptConflict: [" [EN] [EN][EN] [EN] [EN] [EN]  {revision}。[EN][EN] [EN]  of  [EN] ；[EN] [EN] [EN][EN] [EN]  [EN] 。", "Prompts changed to version {revision}. Your draft is kept; compare and save again."],
			promptConflictParts: [" [EN] [EN][EN] [EN] [EN] [EN]  {revision}， [EN]  {parts}  [EN] [EN][EN][EN]； [EN] [EN] [EN]  [EN]  of  [EN]  [EN] [EN]。", "Prompts changed to version {revision}, including {parts}, which you changed too; saving keeps your version."],
			promptSavedPending: [" [EN] ； [EN]  [EN] [EN][EN][EN] [EN]  Session。", "Saved; the notice is waiting to reach the main Session."],
			promptSessions: ["Session  [EN] [EN] [EN]  of  [EN] ", "Versions used by Sessions"],
			promptSessionItem: ["{session}： [EN]  {revision}", "{session}: version {revision}"],
			promptNoSessions: [" [EN]  [EN]  [EN] ", "No model requests yet"],
			"promptRole.orchestrator": [" [EN]  Session", "Main Session"],
			"promptRole.worker": ["executor Session", "Executor Session"],
			deploymentIntro: [" [EN]  of  dsh-superagent  [EN] ，[EN] [EN]  DSH  [EN]  of  dsh-superagent  [EN] ； [EN] [EN][EN][EN][EN]， [EN]  dsh-superagent。", "dsh-superagent's settings on this machine, kept in the dsh-superagent entry of the DSH configuration; a saved change applies at once, without restarting dsh-superagent."],
			deploymentUnavailable: ["dsh-superagent [EN][EN] [EN] [EN][EN][EN] [EN] [EN][EN][EN]。", "These values can be changed once dsh-superagent has started."],
			deploymentDerived: [" [EN] andaccount", "Repository and accounts"],
			deploymentDerivedHint: ["[EN] [EN]  [EN] [EN] of  [EN]  [EN]  CLI  [EN] 。", "Derived from the repository and the CLIs in the Source settings."],
			deploymentRepository: [" [EN] ", "Repository"],
			deploymentAgent: [" [EN] account", "Agent account"],
			deploymentFeishu: ["Feishu [EN] ", "Feishu bot"],
			deploymentFeishuNone: [" [EN]  [EN] ", "Not set"],
			deploymentAccountsWhere: ["account [EN]  dsh-superagent  [EN]  of  [EN]  [EN] [EN] [EN] 。", "Accounts are changed in the Source settings of the dsh-superagent panel."],
			deploymentMachine: ["[EN] [EN] ", "This machine"],
			deploymentStateDir: [" [EN]  [EN] ", "State directory"],
			deploymentStateDirHint: [" [EN] [EN]、 [EN] 、executor of  [EN]  [EN]  [EN]  of  git [EN][EN] [EN]  [EN] ，[EN][EN] [EN]  DSH  [EN] [EN] [EN] 。", "Holds the database, locks, the Executor's commands and the agent's git configuration; change it only in the DSH configuration file."],
			deploymentLimits: [" [EN] ", "Limits"],
			deploymentLimitsHint: [" [EN]  of  [EN] ： [EN]  of  [EN] [EN][EN][EN][EN]， [EN]  [EN]  [EN]  [EN] [EN][EN][EN][EN][EN][EN]、[EN] [EN]  [EN] [EN][EN] [EN] [EN]。", "Resource limits on this machine: how long a saved prompt may be, and how many Thread pages Eval may read and how long one read may take."],
			deploymentPromptMaxChars: [" [EN] [EN] of [EN][EN] [EN] [EN]", "Largest prompt configuration / characters"],
			deploymentContextPages: ["[EN] [EN]  [EN] [EN][EN] of  [EN] [EN][EN]", "Thread pages one Assessment may read"],
			deploymentContextTimeout: ["[EN] [EN]  [EN]  [EN]  of  [EN]  / [EN] [EN] ", "Time limit of one context read / ms"],
			deploymentRefused: ["DSH [EN][EN][EN][EN] [EN]  [EN] ： [EN] [EN][EN][EN] [EN] [EN] [EN] 。[EN] [EN] [EN][EN][EN][EN][EN] [EN] [EN]。", "DSH refused the change; the settings may have changed elsewhere. Discard to see the current values."],
			deploymentNoForms: ["[EN] [EN]  DSH  [EN] [EN][EN][EN][EN][EN][EN]，[EN][EN][EN][EN][EN] [EN]  DSH  [EN]  of  dsh-superagent  [EN]  [EN] 。", "This DSH version has no configuration forms; change these values in the dsh-superagent entry of the DSH configuration file."],
			deploymentReadOnly: [" [EN] [EN][EN] of [EN][EN][EN][EN] [EN]  [EN] [EN][EN][EN]。", "Only a browser on this machine can change these values."],
			setupCheck: [" [EN] ", "Check again"],
			setupChecking: ["[EN] [EN]  [EN] ，dsh-superagent  [EN] ", "Checking again; dsh-superagent is restarting"],
			setupCheckInterrupts: [" [EN] [EN] [EN]  dsh-superagent：{count}  [EN] in progress of  [EN] ， [EN] 。", "Checking again restarts dsh-superagent: {count} running Assignments stop and start again with a recovery note."],
			"reason.not_human": ["[EN] [EN] ", "Automated message"],
			"reason.not_a_member": ["[EN][EN] [EN] [EN] [EN]  [EN]  of  [EN] ", "Sender is not on this Source's list"],
			"reason.no_mention": [" [EN]  [EN] [EN] [EN] ，[EN][EN] [EN]  [EN] [EN][EN][EN] [EN] ", "Does not address the agent, and this Source does not receive the rest"],
			"reason.admission_ignored": [" [EN] [EN] [EN]  [EN] ", "Admission set to ignore"],
			"reason.chat_not_allowed": [" [EN] [EN] [EN] [EN] of  [EN] [EN]", "Chat is not a listened chat"],
			"reason.direct_messages_not_allowed": ["private chat [EN] [EN]", "Direct messages are off"],
			"reason.observation_only": [" [EN]  of  [EN] （ [EN] ）", "Observe-only chat (legacy filter)"],
			"reason.untracked_source": [" [EN]  [EN] [EN] [EN] ", "Thread not subscribed"],
			"reason.issue_assigned": ["Issue  [EN] [EN][EN][EN]", "Issue has an assignee"],
			"reason.issue_closed": ["Issue closed", "Issue is closed"],
			"reason.issue_has_pull_request": ["Issue  [EN]  [EN]  PR", "Issue has a linked PR"],
			"reason.issue_unclaimed_less_than_day": ["Issue [EN][EN][EN][EN] [EN] [EN][EN][EN]", "Issue unclaimed for less than a day"],
			"reason.task_ended": [" [EN]  [EN] ", "Ticket ended"],
			"reason.task_paused": [" [EN] [EN][EN]", "Ticket paused"],
			"reason.subscription_inactive": [" [EN]  [EN] [EN]", "Subscription inactive"],
			"reason.subscription_removed": [" [EN] [EN] [EN] ", "Subscription removed"],
			"reason.issue_awaiting_eligibility": [" [EN] [EN] Issue  [EN] ", "Waiting for Issue eligibility"],
			"reason.timeout": [" [EN] [EN] [EN]  [EN] ", "Eval timed out"],
			"reason.policyChanged": [" [EN] [EN] [EN] [EN][EN][EN]", "Policy changed during the Eval"],
			"reason.noAdmissible": [" [EN] [EN] [EN]  of  [EN] ", "No admissible Trigger"],
			"reason.startedTicket": ["[EN][EN][EN][EN] [EN]  {ticket}", "Already started Ticket {ticket}"],
			"reason.acceptedBefore": [" [EN]  {trigger} [EN] [EN] [EN] [EN] ", "Trigger {trigger} was accepted before"],
			"reason.routed": ["[EN][EN][EN] [EN]  {ticket}", "Routed to Ticket {ticket}"],
			"reason.stopUnknown": ["[EN] [EN]  of  [EN] [EN][EN] [EN]  [EN]  [EN] ", "The Ticket to stop is unknown or ended"],
			"reason.stopNotExplicit": [" [EN]  [EN]  [EN]  of [EN] [EN] [EN][EN]", "Stopping needs an explicit request from someone on the list"],
			"reason.directionUnsettled": ["[EN][EN][EN][EN] [EN] [EN] [EN]  [EN] ， [EN] [EN][EN][EN][EN] [EN] [EN][EN] [EN] ", "Intent or target not settled, or a product or design decision is still open"],
			"reason.noRuleMatched": [" [EN]  [EN]  of  [EN]  [EN]  [EN] ", "No enabled admission rule matched"],
			"reason.ignoredFromCard": ["[EN][EN] [EN] [EN] [EN] ， [EN] [EN] [EN]  [EN] ", "Ignored from its card, without a rule assessment"],
			"reason.observed": [" [EN] ：[EN][EN] [EN] （{text}）", "Observe mode: would accept ({text})"],
			"reason.explicitRouted": [" [EN]  of [EN] [EN]  [EN] ，[EN] [EN]  Session  [EN] ", "Explicit request from someone on the list, accepted by the main Session"],
			"reason.legacyImport": ["[EN] [EN]  [EN] [EN]", "Imported from a legacy Ticket record"],
			"reason.channelGone": [" [EN]  [EN] ", "The conversation can no longer receive messages"],
			"reason.channelIgnored": [" [EN] [EN][EN][EN][EN] [EN] [EN][EN]", "The Source no longer listens to this conversation"],
			"reason.hostRestarted": ["dsh-superagent  [EN] ", "dsh-superagent restarted"],
			"reason.retried": ["[EN][EN] [EN] ", "Retried by a person"],
			"reason.completed": [" [EN] ", "Completed"],
			"reason.dropped": [" [EN] ，closed", "No action needed; closed"],
			"reason.merged": ["PR merged", "PR merged"],
			"reason.closed": ["PR closed", "PR closed"],
			"reason.stopped": ["[EN][EN] [EN] ", "Stopped by a human"],
			"reason.revoked": [" [EN] [EN][EN]", "Mandate no longer valid"],
			"reason.humanStop": ["[EN][EN][EN] [EN] ", "Someone asked to stop"],
			"reason.forwarded": ["[EN] [EN] [EN] [EN]  of  [EN] ", "Fanned out to the Thread's Ticket"],
			"reason.senderNotMember": ["[EN][EN] [EN] [EN] [EN]  [EN]  of  [EN] ", "Sender is not on this Source's list"],
			"reason.source_disabled": [" [EN] [EN][EN] [EN] ", "Source disabled"],
			"reason.issue_sender_or_admission_disabled": ["Issue  [EN] [EN] [EN]  [EN]  [EN]  [EN] [EN] [EN] closed", "Issue sender not on the list, or proactive accept off"],
			"reason.source_not_installed": [" [EN] [EN] [EN] [EN]", "Source plugin not loaded"],
			"reason.issue_unclaimed_less_than_wait": ["Issue [EN][EN][EN][EN] [EN] [EN] [EN] [EN][EN][EN]", "Issue unclaimed for less than the wait"],
			glossary: [" [EN] ", "Glossary"],
			glossaryIntro: [" [EN] ； [EN] 、[EN] [EN]  [EN] [EN] [EN] [EN]。", "The interface shows one language; documents, code and tools use the English terms."],
			glossaryChinese: [" [EN] ", " [EN] "],
			glossaryEnglish: ["English", "English"],
			glossaryMeaning: [" [EN] ", "Meaning"],
			"term.source": [" [EN] ", "Source"],
			"term.trigger": [" [EN] ", "Trigger"],
			"term.thread": [" [EN] ", "Thread"],
			"term.correlation": [" [EN] ", "Correlation"],
			"term.channel": [" [EN] ", "Channel"],
			"term.policy": [" [EN] ", "Policy"],
			"term.eval": [" [EN] ", "Eval"],
			"term.gate": [" [EN] ", "Gate"],
			"term.assessment": [" [EN] ", "Assessment"],
			"term.decision": [" [EN] ", "Decision"],
			"term.mandate": [" [EN] ", "Mandate"],
			"term.ticket": [" [EN] ", "Ticket"],
			"term.assignment": [" [EN] ", "Assignment"],
			"term.subscription": [" [EN] ", "Subscription"],
			"term.fanout": [" [EN] ", "Fan-out"],
			"term.executor": ["executor", "Executor"],
			"term.report": [" [EN] ", "Report"],
			"term.attention": ["[EN][EN][EN] [EN] ", "Attention"],
			"term.disposition": [" [EN] [EN]", "Disposition"],
			"term.input": [" [EN] ", "Input"],
			"term.scope": [" [EN] ", "Scope"],
			"term.strength": [" [EN] ", "Strength"],
			"term.agent": [" [EN] ", "Agent"],
			"term.mainSession": [" [EN]  Session", "Main Session"],
			"term.executorSession": ["executor Session", "Executor Session"],
			"term.policyVersion": [" [EN] ", "Policy version"],
			"meaning.agent": [" [EN]  dsh-superagent  [EN] [EN] of  [EN] ：passed GitHub account、Feishu [EN]  [EN]  [EN]  [EN]  [EN] [EN] [EN] [EN]", "The virtual colleague dsh-superagent runs: it acts on the Sources through its identities, such as a GitHub account or a Feishu bot"],
			"meaning.mainSession": [" [EN]  [EN] 、 [EN]  [EN] [EN] [EN]  of  DSH Session； [EN] [EN][EN] orchestrator", "The DSH Session that evaluates Triggers, accepts and dispatches work, and replies; prompts call it the orchestrator"],
			"meaning.executorSession": ["executor [EN] [EN] [EN]  [EN] [EN] [EN]  of  DSH Session； [EN] [EN][EN] worker", "The DSH Session the Executor runs for one Ticket; prompts call it the worker"],
			"meaning.policyVersion": [" [EN]  [EN] 、[EN] [EN] [EN] of  [EN]  [EN]  [EN] [EN] of [EN] [EN] [EN] of  [EN] ；[EN] [EN]  [EN] [EN] [EN] [EN] of  [EN] ", "The identifier of one combination of rules, the Policy on each Source and accept mode; each Ticket records the version it was accepted under"],
			"glossaryGroup.roles": [" [EN] ", "Roles"],
			"meaning.source": ["[EN] [EN]  of  [EN] ； [EN]  of  [EN] （ [EN]  [EN] [EN] [EN] 、 [EN] ）", "An event stream that produces Triggers; a plugin-provided kind plus one configuration (whether it runs, what it listens to)"],
			"meaning.trigger": [" [EN] [EN] of [EN] [EN] [EN][EN][EN][EN][EN]", "One immutable event produced by a Source"],
			"meaning.thread": [" [EN]  of  [EN] ；[EN][EN][EN][EN] [EN] [EN] [EN]  [EN] ", "Triggers in time order; one Eval at a time"],
			"meaning.correlation": ["[EN] [EN]  [EN] [EN] [EN]  [EN] [EN] [EN] [EN][EN] of  [EN] ， [EN] ", "Relation between Threads that share a Trigger; context only"],
			"meaning.channel": [" [EN]  of  [EN] ， [EN] [EN] [EN] ", "The write-only side of a Thread, for replies"],
			"meaning.policy": [" [EN] [EN] of  [EN]  [EN]  [EN] [EN] [EN] [EN] of  [EN] ； [EN]  [EN]  [EN] [EN]、 [EN] ", "Versioned rules and each Source's list; decides who may originate work and what is accepted"],
			"meaning.eval": ["[EN][EN] [EN] [EN][EN] [EN]  of  [EN] ", "The process that turns a batch of Triggers into a Decision"],
			"meaning.gate": [" [EN]  of  [EN] [EN][EN]： [EN]  [EN] [EN]、 [EN] [EN]", "First Eval layer: who may originate work, and how strongly"],
			"meaning.assessment": [" [EN] [EN] of  [EN] [EN]", "Eval step where the model judges meaning"],
			"meaning.decision": [" [EN]  of  [EN] ", "The result of an Eval"],
			"meaning.mandate": [" [EN] [EN][EN][EN] of  [EN] ： [EN] 、 [EN] 、 [EN]  of  [EN] ", "Authorization produced by accept: strength, scope and Policy version"],
			"meaning.ticket": ["[EN] [EN]  of  [EN] ", "An authorized unit of work"],
			"meaning.assignment": [" [EN] and[EN] [EN] executor Session  of  [EN] ", "Binding of a Ticket to one Executor Session"],
			"meaning.subscription": [" [EN] and [EN]  of  [EN] ； [EN]  Session [EN] [EN]  [EN]  [EN] [EN][EN][EN] [EN]  [EN] [EN][EN][EN] [EN]  [EN] [EN][EN]，executor[EN] [EN] [EN]and[EN] [EN] [EN] of  [EN] ", "Relation between a Ticket and a Thread; the main Session attaches a Thread only when its message points at the Ticket, and the Executor can drop a Thread unrelated to its Ticket"],
			"meaning.fanout": [" [EN]  [EN] [EN] of  [EN] [EN] [EN]  [EN]  [EN]  [EN] ，[EN][EN] [EN] ", "Triggers on a subscribed Thread reach the Ticket as context, without authority"],
			"meaning.executor": [" [EN]  [EN]  of  [EN] ：[EN] [EN]  [EN] [EN] [EN] executor Session  [EN]  [EN]  [EN] ", "What runs Assignments: one Executor Session and directory per Ticket"],
			"meaning.report": [" [EN] [EN] [EN] [EN] of  [EN] ", "State an Assignment reports to its Ticket"],
			"meaning.attention": [" [EN] [EN] [EN] [EN][EN] [EN]  of  [EN] ", "A question on a Ticket waiting for a human"],
			"meaning.disposition": ["[EN] [EN]  [EN]  [EN] 、 [EN] 、 [EN]  of  [EN] ", "Where a Trigger went: filtered, evaluated, fanned out"],
			"meaning.input": [" [EN]  [EN]  of  [EN] （ [EN]  of  [EN] 、 [EN] 、 [EN] 、 [EN] ）", "Context delivered to a Ticket (fanned-out Triggers, Policy changes, resumes, text)"],
			"meaning.scope": [" [EN] [EN] of [EN] [EN] ", "The work a Mandate allows"],
			"meaning.strength": [" [EN] and [EN]  of  [EN]  [EN] ", "How strong the grounds of a Mandate or Eval are"],
			legendTitle: [" [EN] [EN]", "Status colors"],
			"legend.done": [" [EN] 、 [EN]  [EN] [EN] [EN] ", "Done, ready or accepted"],
			"legend.ongoing": [" [EN]  [EN]  [EN] [EN]", "Running or evaluating"],
			"legend.warning": [" [EN] [EN]、 [EN]  [EN]  [EN] [EN]", "Waiting, blocked or needs a person"],
			"legend.error": ["failed [EN] [EN]", "Failed or failing"],
			"legend.idle": [" [EN] 、[EN][EN] [EN]  [EN] [EN][EN][EN]", "Ended, disabled or no follow-up"],
			"term.environment": [" [EN]  [EN] ", "Execution environment"],
			"meaning.environment": ["[EN] [EN]  [EN]  of executor Session  [EN]  [EN] [EN] [EN]  of  [EN] ：executor [EN] [EN] [EN] [EN] of  [EN] ，[EN] [EN] [EN] [EN] 、[EN] [EN]  [EN] ", "Where a Ticket's Executor Session and prepare command run: the variables the Executor and the Sources register, each with a key, a value and a description"],
			"userError.unknownTicket": ["[EN][EN][EN][EN] [EN]  [EN] 。", USER_ERRORS.unknownTicket[1]],
			"userError.unknownProblem": ["[EN][EN][EN][EN] [EN]  [EN]  of  [EN] 。", USER_ERRORS.unknownProblem[1]],
			"userError.unknownTrigger": ["[EN][EN][EN][EN] [EN]  [EN] 。", USER_ERRORS.unknownTrigger[1]],
			"userError.unknownAssignment": ["[EN][EN][EN][EN] [EN]  [EN] 。", USER_ERRORS.unknownAssignment[1]],
			"userError.unknownBlock": [" [EN] [EN] [EN]  [EN] [EN]：{block}", USER_ERRORS.unknownBlock[1]],
			"userError.unknownPromptRevision": [" [EN]  [EN]  [EN]  {revision}。", USER_ERRORS.unknownPromptRevision[1]],
			"userError.unknownPromptPart": [" [EN]  [EN]  [EN]  [EN] [EN] {part}。", USER_ERRORS.unknownPromptPart[1]],
			"userError.ticketEnded": [" [EN]  [EN] 。", USER_ERRORS.ticketEnded[1]],
			"userError.assignmentEnded": ["[EN] [EN]  [EN]  [EN] ， [EN] [EN][EN][EN] [EN]  of  [EN] [EN]。", USER_ERRORS.assignmentEnded[1]],
			"userError.evalFinished": [" [EN]  {eval}  [EN] ， [EN] [EN][EN][EN][EN] of  [EN] [EN]；[EN][EN][EN] [EN]  [EN] [EN] [EN]  of  [EN] [EN] [EN] 。", USER_ERRORS.evalFinished[1]],
			"userError.notAdmissible": ["[EN] [EN]  [EN]  [EN] passed [EN] ：{reason}", USER_ERRORS.notAdmissible[1]],
			"userError.notExplicit": ["passed orchestrator_route  [EN] [EN] [EN] [EN] [EN] [EN] of  [EN]  [EN] ； [EN] [EN] [EN]  of  [EN] [EN] [EN]  orchestrator_eval  [EN]  orchestrator_eval_decide  [EN] 。", USER_ERRORS.notExplicit[1]],
			"userError.ticketStopped": ["[EN] [EN] [EN][EN] [EN]  [EN] ； [EN] [EN] [EN] passed orchestrator_route  [EN] 。", USER_ERRORS.ticketStopped[1]],
			"userError.mandateRevoked": [" [EN] [EN] [EN]  [EN] ，[EN] [EN]  [EN]  of  [EN] [EN][EN]； [EN] [EN] [EN] passed orchestrator_route  [EN] 。", USER_ERRORS.mandateRevoked[1]],
			"userError.notRetryable": [" [EN] in progress of  [EN] [EN] [EN]  [EN] ， [EN] executor [EN] [EN] [EN]  [EN]  [EN] failed [EN]  [EN] [EN][EN][EN] [EN] [EN][EN][EN] [EN] ， [EN] [EN][EN]executor [EN]  [EN] failed[EN][EN][EN] [EN] 。", USER_ERRORS.notRetryable[1]],
			"userError.sourceThread": ["[EN] [EN]  [EN] [EN][EN][EN][EN] [EN]  of  [EN] ，[EN][EN][EN] [EN] 。", USER_ERRORS.sourceThread[1]],
			"userError.followedThread": ["[EN] [EN]  [EN] [EN] of  [EN] ， [EN] [EN] of  PR，[EN][EN][EN] [EN] 。", USER_ERRORS.followedThread[1]],
			"userError.notFollowing": ["[EN] [EN]  [EN]  [EN]  [EN] [EN] [EN]  [EN] 。", USER_ERRORS.notFollowing[1]],
			"userError.questionWithResult": [" [EN]  of  [EN] [EN][EN][EN][EN] [EN]  [EN]  of  [EN]  [EN]  [EN] ，[EN][EN] [EN] 。", USER_ERRORS.questionWithResult[1]],
			"userError.askerWithoutQuestion": ["[EN][EN] [EN]  of  [EN]  [EN] [EN][EN][EN][EN][EN] of  [EN] 。", USER_ERRORS.askerWithoutQuestion[1]],
			"userError.notAsker": [" [EN] [EN][EN][EN][EN][EN][EN][EN] of  [EN]  of  [EN] ，[EN][EN][EN] [EN]  [EN] [EN] [EN]  [EN] 。", USER_ERRORS.notAsker[1]],
			"userError.notAnswerable": [" [EN] [EN][EN][EN][EN][EN][EN] [EN]  of 、 [EN]  of  [EN] ，[EN][EN] [EN]  [EN]  [EN] [EN] [EN]  [EN] 。", USER_ERRORS.notAnswerable[1]],
			"userError.ackEnded": [" [EN]  [EN] ，[EN][EN] [EN]  [EN]  of  [EN] 。", USER_ERRORS.ackEnded[1]],
			"userError.notReached": ["[EN] [EN]  [EN]  [EN] [EN] [EN] executor。", USER_ERRORS.notReached[1]],
			"userError.handedBack": ["[EN] [EN]  [EN] [EN][EN][EN][EN][EN] [EN]  [EN] 。", USER_ERRORS.handedBack[1]],
			"userError.handedBackHere": ["[EN] [EN]  [EN]  of executor[EN][EN][EN] [EN]  [EN] [EN]，[EN] [EN] [EN][EN][EN][EN] [EN]  of  [EN] ：[EN][EN][EN][EN] [EN]  [EN] [EN] [EN] 、 [EN] [EN][EN][EN] [EN]  [EN] ， [EN]  [EN] [EN]。", USER_ERRORS.handedBackHere[1]],
			"userError.workerDecides": ["[EN][EN] [EN] [EN]passed[EN] [EN]  [EN]  [EN]  [EN]  {tickets}：[EN] [EN]  of executor[EN][EN][EN] [EN]  [EN] [EN][EN][EN] [EN]  [EN] ， [EN]  of  [EN] ，[EN][EN][EN] [EN]  [EN]  [EN] 。 [EN]  [EN] [EN]， [EN]  orchestrator_route  [EN]  kind [EN] [EN]  stop。", USER_ERRORS.workerDecides[1]],
			"userError.ackNoChannel": [" [EN]  [EN] [EN][EN][EN][EN][EN][EN] [EN] executor、 [EN]  of [EN] [EN] 。", USER_ERRORS.ackNoChannel[1]],
			"userError.ackNotPerson": ["[EN][EN] [EN] [EN][EN] [EN]  of  [EN] ，[EN][EN] [EN]  [EN] 、CI  [EN] executor of  [EN] 。", USER_ERRORS.ackNotPerson[1]],
			"userError.notReady": [" [EN] [EN][EN][EN][EN]。 [EN] [EN] [EN]  [EN] [EN]， [EN] [EN][EN][EN][EN][EN] of  [EN]  [EN] ；[EN][EN][EN] [EN] [EN][EN] [EN] ， [EN] passed[EN] [EN] [EN]。", USER_ERRORS.notReady[1]],
			"userError.notAttention": ["[EN][EN][EN] [EN]  of  [EN]  [EN]  [EN]  human_action [EN] [EN] [EN] [EN] [EN] [EN] [EN][EN][EN] [EN]  of  [EN] 。[EN] [EN]  of [EN][EN] [EN]  [EN] [EN]。", USER_ERRORS.notAttention[1]],
			"userError.notQuestion": [" [EN] [EN][EN][EN][EN][EN][EN] [EN]  of  [EN] ，[EN][EN] [EN] executor [EN]  [EN] [EN] [EN] 。", USER_ERRORS.notQuestion[1]],
			"userError.noAnswer": ["executor[EN] [EN]  [EN] [EN][EN][EN][EN] of  [EN] 。[EN] [EN] [EN]executor of  [EN] ， [EN]  [EN]  orchestrator_ticket_request_status  [EN] [EN][EN]（[EN][EN][EN][EN][EN] [EN] [EN] [EN]  of executor[EN][EN] [EN] ）；[EN] [EN] [EN][EN][EN][EN] [EN] 。", USER_ERRORS.noAnswer[1]],
			"userError.noChannel": ["[EN] [EN]  [EN]  [EN]  [EN]  [EN] [EN] [EN]  [EN]  of  [EN] 。", USER_ERRORS.noChannel[1]],
			"userError.panelOnlyEnvironment": [" [EN]  [EN] （ [EN]  [EN] 、 [EN] 、 [EN]  of  [EN] ）[EN][EN] [EN]  [EN]  [EN] 。", USER_ERRORS.panelOnlyEnvironment[1]],
			"userError.panelOnlyAccounts": [" [EN] [EN] [EN]  of  [EN] [EN] [EN] （ [EN] account CLI）[EN][EN] [EN]  [EN]  [EN] 。", USER_ERRORS.panelOnlyAccounts[1]],
			"userError.setupComplete": [" [EN] [EN][EN]passed。", USER_ERRORS.setupComplete[1]],
			"userError.modelUnavailable": ["{block}  of  [EN] [EN] [EN] ：{error}", USER_ERRORS.modelUnavailable[1]],
			"userError.promptTooLong": [" [EN] [EN][EN][EN] {limit}  [EN]  [EN] 。", USER_ERRORS.promptTooLong[1]],
			"userError.promptPlaceholders": ["「{part}」 of [EN][EN][EN] [EN]  {placeholders}， [EN] 。", USER_ERRORS.promptPlaceholders[1]],
			"userError.promptPartEmpty": ["「{part}」 [EN] [EN][EN][EN] [EN] [EN]；[EN][EN] [EN]  [EN]  [EN] ，[EN] [EN] [EN] [EN]  [EN] 。", USER_ERRORS.promptPartEmpty[1]],
			"userError.sourceNotInstalled": ["{source}  [EN]  of [EN] [EN] [EN]。", USER_ERRORS.sourceNotInstalled[1]],
			"userError.noLabels": ["[EN] [EN]  [EN]  [EN] [EN] [EN] [EN] [EN]  of  [EN] 。", USER_ERRORS.noLabels[1]],
			"userError.nothingToSync": ["{source}  [EN] [EN] of  [EN]  [EN] [EN][EN][EN][EN][EN][EN]， [EN] [EN][EN] [EN]  [EN] closed [EN]  [EN]  [EN] 。", USER_ERRORS.nothingToSync[1]],
			"setup.repositoryUnset": ["GitHub  [EN]  [EN]  [EN] [EN] of  [EN] 。", SETUP_PROBLEMS.repositoryUnset[1]],
			"setup.foreignFile": ["{file} [EN] [EN]  dsh-superagent  [EN]  of  [EN] ； [EN] ， [EN] [EN][EN] [EN]  [EN]  [EN] 。", SETUP_PROBLEMS.foreignFile[1]],
			"setup.gitTooOld": ["git  [EN]  [EN]  dsh-superagent  [EN]  github.com  [EN]  of  [EN] ； [EN]  git 2.32  [EN] [EN] [EN]  [EN] 。", SETUP_PROBLEMS.gitTooOld[1]],
			"setup.environmentFailed": ["[EN][EN] [EN]  of [EN] [EN]  [EN] failed。", SETUP_PROBLEMS.environmentFailed[1]],
			"setup.agentCliUnset": [" [EN]  [EN]  [EN]  of  GitHub CLI。", SETUP_PROBLEMS.agentCliUnset[1]],
			"setup.agentCliMissing": ["[EN][EN][EN] [EN]  of  GitHub CLI。", SETUP_PROBLEMS.agentCliMissing[1]],
			"setup.agentCliSignedOut": [" [EN]  of  GitHub CLI  [EN]  of account。", SETUP_PROBLEMS.agentCliSignedOut[1]],
			"setup.agentCliNoAccount": [" [EN]  of  GitHub CLI  [EN]  [EN]  GitHub account。", SETUP_PROBLEMS.agentCliNoAccount[1]],
			"setup.repositoryUnreadable": ["@{account}  [EN]  {repository}。", SETUP_PROBLEMS.repositoryUnreadable[1]],
			"setup.repositoryUnreported": [" [EN]  of  GitHub CLI  [EN] [EN] {repository}。", SETUP_PROBLEMS.repositoryUnreported[1]],
			"setup.repositoryReadOnly": ["@{account}  [EN]  {repository}  of  [EN] 。", SETUP_PROBLEMS.repositoryReadOnly[1]],
			"setup.feishuCliFailed": [" [EN]  of  lark-cli [EN] [EN] 。", SETUP_PROBLEMS.feishuCliFailed[1]],
			"setup.feishuNoApp": [" [EN]  of  lark-cli  of  auth status  [EN]  [EN] [EN] [EN] 。", SETUP_PROBLEMS.feishuNoApp[1]],
			"setup.feishuBotNotReady": ["[EN] [EN]  {app}  of  [EN]  [EN]  [EN]  [EN]  {status}； [EN]  lark-cli [EN][EN] [EN] [EN]。", SETUP_PROBLEMS.feishuBotNotReady[1]],
			"setup.feishuUserIdentity": [" [EN]  of  lark-cli [EN] [EN]  [EN] （strict mode  [EN]  {mode}）； [EN]  docs/006-deployment.md [EN] [EN] [EN][EN] strict mode  [EN]  bot  of  [EN] 。", SETUP_PROBLEMS.feishuUserIdentity[1]],
			"setup.feishuNoBot": ["Feishu [EN] [EN] [EN] [EN] [EN]  of  open_id。", SETUP_PROBLEMS.feishuNoBot[1]],
			"healthCode.setupPending": [" [EN] ", HEALTH_TEXT.setupPending],
			"healthCode.sourceOff": ["closed", HEALTH_TEXT.sourceOff],
			"healthCode.feishuCliUnset": [" [EN] [EN] [EN] ，[EN] [EN]  [EN]  [EN]  of  lark-cli", HEALTH_TEXT.feishuCliUnset],
			"healthCode.feishuBotMissing": [" [EN] [EN]Feishu [EN] ", HEALTH_TEXT.feishuBotMissing],
			"healthCode.pollFailures": [" [EN]  {count}  [EN]  [EN] failed， [EN] [EN] [EN] ：{error}", HEALTH_TEXT.pollFailures]
		};
		const language = (index) => Object.fromEntries(Object.entries(TEXT).map(([key, pair]) => [key, pair[index]]));
		const zh = language(0);
		const en = language(1);
		/** Glossary terms grouped by stage flow after the acting roles; each key maps to `term.<key>` and `meaning.<key>`. */
		const GLOSSARY = {
			roles: [
				"agent",
				"mainSession",
				"executorSession"
			],
			source: ["source", "channel"],
			trigger: [
				"trigger",
				"thread",
				"correlation",
				"subscription",
				"fanout",
				"disposition"
			],
			eval: [
				"policy",
				"policyVersion",
				"eval",
				"gate",
				"assessment",
				"decision",
				"mandate",
				"scope",
				"strength"
			],
			execution: [
				"executor",
				"environment",
				"ticket",
				"assignment",
				"input",
				"report",
				"attention"
			]
		};
		const GLOSSARY_VALUES = {
			decision: [
				"decision.accept",
				"decision.reopen",
				"decision.stop",
				"decision.ignore",
				"decision.unavailable"
			],
			strength: ["strength.explicit", "strength.inferred"],
			ticket: [
				"stage.answer",
				"stage.review",
				"stage.blocked",
				"stage.failed",
				"stage.delivery",
				"stage.queued",
				"stage.working",
				"stage.idle",
				"ticket.ended"
			],
			assignment: [
				"assignment.pending",
				"assignment.running",
				"assignment.ended"
			],
			report: [
				"report.progress",
				"report.waiting",
				"report.ready",
				"report.blocked",
				"report.failed",
				"report.dropped"
			]
		};
		//#endregion
		//#region src/client/overview.tsx
		function ProblemLine({ problem, onChanged }) {
			const { t, call, navigate } = usePanel();
			const post = useAction((request) => request(), { reload: onChanged });
			const row = (title, detail, route, hint, actions) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
				className: "dt-row dt-link dt-att dt-att-error",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-row-main",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-att-what",
							children: route ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dt-open dt-open-wrap",
								onClick: () => navigate(route),
								children: title
							}) : title
						}),
						detail,
						hint && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: hint }),
						actions && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-row-meta dt-row-buttons",
							children: actions
						})
					]
				})
			});
			const go = (label, route) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
				variant: "outline",
				size: "sm",
				icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
					name: "settings",
					size: 14
				}),
				onClick: () => navigate(route),
				children: label
			});
			const raw = (text) => text && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "dt-error dt-clamp dt-mono",
				children: text
			});
			const worded = (text) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "dt-error",
				children: text
			});
			switch (problem.kind) {
				case "setup": return row(t(problem.place === "feishu" ? "problemSetupFeishu" : "problemSetup"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dt-error",
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SetupMessage, { problem })
				}), setupPage(problem.place), t(`problemSetupFix.${problem.place}`), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CheckSetupButton, {}));
				case "no-source": return row(t("problemNoSource"), void 0, settingsRoute("source"), void 0, go(t("actionOpenSources"), settingsRoute("source")));
				case "no-allowed": return row(t("problemNoAllowed"), void 0, settingsRoute("eval"), void 0, go(t("actionAddAllowed"), settingsRoute("eval")));
				case "executor-paused": return row(t("problemPaused"), void 0, { page: "execution" }, void 0, /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfirmButton, {
					variant: "outline",
					icon: "play",
					label: t("resumeProcessing"),
					title: t("resumeProcessing"),
					message: t("resumeProcessingConfirm"),
					onConfirm: async () => {
						await call("POST executor/pause", { body: { paused: false } });
						await onChanged();
					}
				}));
				case "runtime-error": return row(t("problemRuntime", { name: valueLabel(t, "health", problem.name) }), raw(problem.detail), void 0);
				case "source-error": {
					const health = problem.source.health;
					return row(t("sourceError", { source: localized(t, problem.source.title) }), health.code ? worded(healthText(t, health)) : raw(health.detail), { page: "source" }, t("sourceErrorHint"));
				}
				case "eval-overdue": return row(t("problemEvalOverdue", { thread: readableMarkers(t, problem.thread.title) }), void 0, {
					page: "trigger",
					id: problem.thread.key
				});
				case "eval-unavailable": return row(t("problemEvalUnavailable", { thread: readableMarkers(t, problem.thread.title) }), raw(reasonLabel(t, problem.reason)), {
					page: "trigger",
					id: problem.thread.key,
					query: { trigger: problem.triggerId }
				}, void 0, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
						name: "refresh",
						size: 14
					}),
					disabled: post.busy,
					onClick: () => {
						post.run(() => call("POST triggers/:id/requeue", { id: problem.triggerId }));
					},
					children: t("requeue")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
					variant: "outline",
					size: "sm",
					icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
						name: "dismiss",
						size: 14
					}),
					disabled: post.busy,
					onClick: () => {
						post.run(() => call("POST decisions/:id/dismiss", { id: problem.decisionId }));
					},
					children: t("dismiss")
				})] }));
				case "outgoing": return row(t("problemReply", {
					source: valueLabel(t, "source", problem.outgoing.channel.source),
					attempts: problem.outgoing.attempts
				}), raw(problem.outgoing.error), void 0);
			}
		}
		function OverviewPage() {
			const { t, call, navigate } = usePanel();
			const { setup } = usePanelData();
			const { data, error, reload } = usePoll(() => call("GET overview"), []);
			if (!data) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoadState, {
				error,
				loading: true
			});
			const stat = (label, value, route) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
				className: "dt-stat",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dt-stat-label",
					children: label
				}), route ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					type: "button",
					className: "dt-textlink dt-stat-value",
					onClick: () => navigate(route),
					children: value
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dt-stat-value",
					children: value
				})]
			});
			const more = (route) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: "dt-textlink dt-more-link",
				onClick: () => navigate(route),
				children: t("details")
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoadState, {
					error,
					loading: false
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Section, {
					title: t("pendingTickets"),
					count: data.person.length,
					children: data.person.length ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: "dt-list dt-cards",
						children: data.person.map((ticket) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TicketLine, {
							ticket,
							question: true,
							onChanged: reload
						}, ticket.id))
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("needsYouNone") })
				}),
				data.problems.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Section, {
					title: t("problems"),
					count: data.problems.length,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: "dt-list dt-cards",
						children: data.problems.map((problem, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ProblemLine, {
							problem,
							onChanged: reload
						}, index))
					})
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Section, {
					title: t("lastDay"),
					action: more({
						page: "trigger",
						query: { filter: "recent" }
					}),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dt-stats",
						children: [
							stat(t("flowReceivedLabel"), data.flow.received),
							stat(t("flowFilteredLabel"), data.flow.filtered, data.flow.filtered ? { page: "source" } : void 0),
							stat(t("flowJudgedLabel"), data.flow.judged),
							stat(t("flowAcceptedLabel"), data.flow.accepted, {
								page: "eval",
								query: { window: "24h" }
							}),
							data.flow.dropped > 0 && stat(t("flowDroppedLabel"), data.flow.dropped, { page: "source" })
						]
					})
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Section, {
					title: t("term.executor"),
					action: more({ page: "execution" }),
					children: setup?.problem ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("executorWaitingSetup") }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dt-stats",
						children: [
							stat(t("executingLabel"), `${data.executor.running} / ${data.executor.maxWorkers}`),
							stat(t("queuedLabel"), data.executor.queued),
							stat(t("idleLabel"), data.executor.idle)
						]
					})
				})
			] });
		}
		//#endregion
		//#region src/client/deployment.tsx
		/**
		* Deployment settings view shared between the panel Settings tab and the DSH Plugin Manager config page.
		* Edits host-level plugin configuration limits through DSH `ConfigForm` when writable.
		*/
		const MACHINE_LIMITS = [
			"promptMaxChars",
			"admissionContextMaxPages",
			"admissionContextTimeoutMs"
		];
		const text = (value) => typeof value === "string" || typeof value === "number" ? String(value) : "";
		const limitsOf = (values) => Object.fromEntries(MACHINE_LIMITS.map((key) => [key, text(values?.[key])]));
		function usePageForm(form) {
			const subscribe = (0, react.useCallback)((listener) => form ? form.subscribe(listener) : () => {}, [form]);
			const state = (0, react.useSyncExternalStore)(subscribe, () => form?.getSnapshot());
			return (0, react.useMemo)(() => form && state ? {
				state,
				mutate: form.mutate.bind(form)
			} : void 0, [form, state]);
		}
		/** Deployment configuration form; falls back to read-only display when DSH config forms are unavailable or read-only. */
		function DeploymentPage({ setup, form, accounts: showAccounts }) {
			const { t, notify } = usePanel();
			const snapshot = form?.state;
			const editable = snapshot?.status === "ready" && snapshot.writable;
			const draft = useDraft({
				saved: limitsOf(editable ? snapshot.value : setup.machine),
				revision: editable ? snapshot.revision : void 0,
				reload: async () => {},
				save: async (value, revision, base) => {
					const ops = MACHINE_LIMITS.filter((key) => value[key].trim() !== base[key].trim()).map((key) => value[key].trim() ? {
						op: "set",
						path: [key],
						value: Number(value[key])
					} : {
						op: "unset",
						path: [key]
					});
					if (!form || !await form.mutate(ops, revision)) throw new Error(t("deploymentRefused"));
					notify(t("saved"));
					return {
						revision: revision + 1,
						restarting: false
					};
				}
			});
			const accounts = setup.accounts;
			const readOnlyHint = !form ? t("deploymentNoForms") : snapshot?.mode === "memory" ? t("deploymentReadOnly") : snapshot?.status === "loading" ? t("loading") : snapshot?.status === "unavailable" ? t("deploymentUnavailable") : !editable ? t("deploymentReadOnly") : void 0;
			const limit = (key, label) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Field, {
				label,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
					type: "number",
					min: LIMITS[key].min,
					max: LIMITS[key].max,
					step: 1,
					value: draft.value[key],
					disabled: !editable,
					onChange: (event) => draft.edit({
						...draft.value,
						[key]: event.target.value
					})
				})
			});
			const feishu = accounts?.feishu ? accounts.feishu.name || accounts.feishu.botId : setup.feishuProblem ? setupText(t, setup.feishuProblem) : t("deploymentFeishuNone");
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
				className: "dt-form",
				onSubmit: (event) => {
					draft.submit(event);
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Fields, {
					disabled: draft.busy,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("deploymentIntro") }),
						setup.problem && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dt-row-buttons",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dt-error",
								role: "status",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SetupMessage, {
									problem: setup.problem,
									lead: true
								})
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CheckSetupButton, {})]
						}),
						showAccounts && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Section, {
							title: t("deploymentDerived"),
							hint: t("deploymentDerivedHint"),
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(KeyValues, { rows: [
								[t("deploymentRepository"), accounts?.repository ?? "—"],
								[t("deploymentAgent"), accounts ? `@${accounts.agent}` : "—"],
								[t("deploymentFeishu"), feishu]
							] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("deploymentAccountsWhere") })]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Section, {
							title: t("deploymentMachine"),
							children: [readOnlyHint && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: readOnlyHint }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dt-field",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "dt-field-head",
									children: [t("deploymentStateDir"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InfoTip, { text: t("deploymentStateDirHint") })]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dt-mono",
									children: setup.machine.stateDir
								})]
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Section, {
							title: t("deploymentLimits"),
							hint: t("deploymentLimitsHint"),
							children: [
								limit("promptMaxChars", t("deploymentPromptMaxChars")),
								limit("admissionContextMaxPages", t("deploymentContextPages")),
								limit("admissionContextTimeoutMs", t("deploymentContextTimeout"))
							]
						})
					]
				}), editable && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SaveBar, {
					...draft,
					onDiscard: draft.discard
				})]
			});
		}
		/** Plugin Manager config page; includes derived repository and accounts because Source settings live in the main panel. */
		function PluginPage({ form }) {
			const { t } = usePanel();
			const { state, error } = usePanelData();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dt-embedded",
				children: state ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DeploymentPage, {
					setup: state.setup,
					form,
					accounts: true
				}) : error ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dt-error",
					role: "alert",
					children: error.message
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dt-hint",
					children: t("loading")
				})
			});
		}
		/** DSH Plugin Manager config view entry; renders nothing in `summary` mode because DSH displays the package description. */
		function PluginConfig({ t, view, form }) {
			return view === "page" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PanelProvider, {
				t,
				interval: 1e4,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PluginPage, { form })
			}) : null;
		}
		//#endregion
		//#region src/client/prompt-config.ts
		const isSkill = (name) => name.startsWith("skill/");
		/** A built-in part, which the editor names `part/<key>`, apart from the team skills (`skill/<name>`). */
		const isPart = (name) => name.startsWith("part/");
		const partKey = (name) => name.slice(5);
		const sections = (config) => [
			...Object.keys(config).filter((name) => name !== "skills" && name !== "overrides"),
			...Object.keys(config.skills).map((name) => `skill/${name}`),
			...Object.keys(config.overrides ?? {}).map((key) => `part/${key}`)
		];
		/** Returns a team section or team skill's text, a built-in part's override, or `undefined` for one the team did not write. */
		const sectionText = (config, name) => isPart(name) ? config.overrides?.[partKey(name)]?.text : isSkill(name) ? config.skills[name.slice(6)] : name !== "skills" && name !== "overrides" && Object.hasOwn(config, name) ? config[name] : void 0;
		/**
		* A configuration with its overrides, none as an empty map, as the editor keeps it: a draft and the version it moves onto then
		* merge override by override, as a host stores no overrides as none. With `parts`, only the overrides of those parts stay, as
		* a version loaded from the history may override a part this version no longer has.
		*/
		const withOverrides = (config, parts) => ({
			...config,
			overrides: Object.fromEntries(Object.entries(config.overrides ?? {}).filter(([key]) => !parts || parts.some((part) => part.key === key)))
		});
		/** The text a built-in part reads with: the team's override, else its built-in text. */
		const partText = (config, part) => config.overrides?.[part.key]?.text ?? part.text;
		/**
		* Override a built-in part with `text`: an override keeps the built-in text it was edited from, the current one when new or
		* when `rebase`, and goes when its text is the built-in text again.
		*/
		function withOverride(config, part, text, rebase = false) {
			const { [part.key]: previous, ...others } = config.overrides ?? {};
			const base = rebase ? part.base : previous?.base ?? part.base;
			return {
				...config,
				overrides: text === void 0 || text === part.text ? others : {
					...others,
					[part.key]: {
						text,
						base
					}
				}
			};
		}
		function withSection(config, name, text) {
			return isSkill(name) ? {
				...config,
				skills: {
					...config.skills,
					[name.slice(6)]: text
				}
			} : {
				...config,
				[name]: text
			};
		}
		function withoutSkill(config, name) {
			const { [name.slice(6)]: _removed, ...skills } = config.skills;
			return {
				...config,
				skills
			};
		}
		/** The sections, skills and overrides of a draft that differ from the saved version; an override re-based counts too. */
		const changedSections = (config, saved) => [.../* @__PURE__ */ new Set([...sections(config), ...sections(saved)])].filter((name) => isPart(name) ? JSON.stringify(config.overrides?.[partKey(name)]) !== JSON.stringify(saved.overrides?.[partKey(name)]) : sectionText(config, name) !== sectionText(saved, name));
		const sectionLabel = (t, view, name) => isPart(name) ? valueLabel(t, "promptPart", partKey(name)) : isSkill(name) ? `${view.skillPrefix}${name.slice(6)}` : valueLabel(t, "promptPart", name);
		const skillNameFree = (name, config, view) => new RegExp(view.skillName).test(name) && !Object.hasOwn(config.skills, name) && !view.builtin.includes(name);
		/** Formats a team prompt part with its heading (omitted for skills, which have no heading). */
		const partWith = (part, base) => part.heading === void 0 ? base : `${part.heading}\n${base}`;
		/** Compute a line diff, folding runs of more than four unchanged lines to their boundary lines and a count. */
		function lineDiff(before, after) {
			const a = before.split("\n"), b = after.split("\n");
			const lcs = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
			for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
			const lines = [];
			for (let i = 0, j = 0; i < a.length || j < b.length;) if (i < a.length && j < b.length && a[i] === b[j]) {
				lines.push({
					kind: "same",
					text: a[i]
				});
				i++;
				j++;
			} else if (j < b.length && (i === a.length || lcs[i][j + 1] >= lcs[i + 1][j])) lines.push({
				kind: "ins",
				text: b[j++]
			});
			else lines.push({
				kind: "del",
				text: a[i++]
			});
			const folded = [];
			for (let k = 0; k < lines.length;) {
				let end = k;
				while (end < lines.length && lines[end].kind === "same") end++;
				if (end - k > 4) folded.push(lines[k], {
					kind: "fold",
					count: end - k - 2
				}, lines[end - 1]);
				else folded.push(...lines.slice(k, Math.max(end, k + 1)));
				k = Math.max(end, k + 1);
			}
			return folded;
		}
		//#endregion
		//#region src/client/prompts.tsx
		/** Prompts settings group: section/skill editor, full composed prompt preview with diffing, and revision history. */
		const originText = (t, view, from) => from === void 0 ? void 0 : from === "defaults" ? t("promptDraftFromDefaults") : "revision" in from ? t("promptDraftFromHistory", { revision: from.revision }) : t("promptDraftSectionReset", { part: sectionLabel(t, view, from.reset) });
		function PromptsPage() {
			const { call } = usePanel();
			const [view, setView] = (0, react.useState)();
			const [error, setError] = (0, react.useState)();
			const reload = (0, react.useCallback)(async () => {
				setView(await call("GET prompts"));
			}, [call]);
			(0, react.useEffect)(() => {
				reload().catch(setError);
			}, [reload]);
			return view ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PromptsEditor, {
				view,
				reload
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoadState, {
				loading: true,
				error
			});
		}
		function PromptsEditor({ view, reload }) {
			const { t, call, notify } = usePanel();
			const saved = withOverrides(view.current.config);
			const draft = useDraft({
				key: `dsh-superagent/prompts/${view.masterId}`,
				saved,
				revision: view.revision,
				reload,
				save: async (config, baseRevision) => {
					const result = await call("PUT prompts", { body: {
						config,
						baseRevision
					} });
					notify(t(result.context_delivery === "pending" ? "promptSavedPending" : "saved"));
					return result;
				}
			});
			const config = draft.value;
			const [tab, setTab] = (0, react.useState)("edit");
			const [selection, select] = (0, react.useState)(draft.meta?.selection ?? "communication");
			const selected = (isPart(selection) ? view.parts.some((part) => part.key === partKey(selection)) : sectionText(config, selection) !== void 0) ? selection : "communication";
			const changed = changedSections(config, saved);
			const edit = (next, note = {}) => draft.edit(next, {
				from: note.from ?? draft.meta?.from,
				selection: note.selection ?? selected
			});
			const open = (name) => {
				select(name);
				setTab("edit");
			};
			const words = {
				merged: (revision) => t("promptConflict", { revision }),
				conflict: (revision, paths) => t("promptConflictParts", {
					revision,
					parts: paths.map(([name, item]) => sectionLabel(t, view, item === void 0 ? name : name === "skills" ? `skill/${item}` : name === "overrides" ? `part/${item}` : name)).join(t("listSeparator"))
				}),
				editing: [
					t("promptsDraftVersion", { revision: draft.revision }),
					t("promptChanges", { count: changed.length }),
					originText(t, view, draft.meta?.from)
				].filter(Boolean).join(" · ")
			};
			const tabs = [
				{
					value: "edit",
					label: t("promptViewEdit")
				},
				{
					value: "full",
					label: t("promptViewFull")
				},
				{
					value: "history",
					label: t("promptViewHistory")
				}
			];
			const removed = view.defaultChanged.filter((item) => item.removed).map((item) => item.part);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-form",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dt-subtabs",
						role: "tablist",
						"aria-label": t("promptViews"),
						children: tabs.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							className: "dt-subtab",
							"aria-selected": tab === item.value,
							onClick: () => setTab(item.value),
							children: item.label
						}, item.value))
					}),
					removed.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("promptRemovedParts", { parts: removed.join(t("listSeparator")) }) }),
					tab === "edit" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PromptSections, {
						config,
						view,
						changed,
						selected,
						onSelect: select,
						onEdit: edit
					}),
					tab === "full" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(FullPrompt, {
						config,
						view,
						dirty: draft.dirty,
						revision: draft.revision,
						onEdit: open
					}),
					tab === "history" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PromptHistory, {
						view,
						from: draft.meta?.from,
						onLoad: (next, from) => edit(withOverrides(next, view.parts), { from })
					}, view.revision),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SaveBar, {
						...draft,
						words,
						onSave: () => {
							draft.submit();
						},
						onDiscard: () => {
							draft.discard();
							reload().catch((failure) => notify(errorText(failure)));
						}
					})
				]
			});
		}
		function PromptSections({ config, view, changed, selected, onSelect, onEdit }) {
			const { t } = usePanel();
			const [name, setName] = (0, react.useState)("");
			const [invalid, setInvalid] = (0, react.useState)(false);
			const item = (section, children) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: "dt-nav-item",
				"aria-current": section === selected ? "true" : void 0,
				onClick: () => onSelect(section),
				children
			}, section);
			const unsaved = (section) => changed.includes(section) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				className: "dt-changed-dot",
				"aria-label": t("unsaved")
			});
			const add = (event) => {
				event.preventDefault();
				if (!skillNameFree(name.trim(), config, view)) {
					setInvalid(true);
					return;
				}
				const section = `skill/${name.trim()}`;
				setName("");
				onEdit(withSection(config, section, ""), { selection: section });
				onSelect(section);
			};
			const part = isPart(selected) ? view.parts.find((item) => item.key === partKey(selected)) : void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-prompt",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("nav", {
					className: "dt-prompt-nav",
					"aria-label": t("promptSections"),
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-nav-group",
							children: t("promptTeamGroup")
						}),
						view.sections.map((section) => item(section, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
							sectionLabel(t, view, section),
							config[section] !== view.defaults[section] && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dt-changed-tag",
								children: t("promptChanged")
							}),
							unsaved(section)
						] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("small", { children: t(`promptPartHint.${section}`) })] }))),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-nav-group",
							children: t("promptBuiltInGroup")
						}),
						view.parts.map((entry) => item(`part/${entry.key}`, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
							sectionLabel(t, view, `part/${entry.key}`),
							config.overrides?.[entry.key] && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dt-changed-tag",
								children: t("promptChanged")
							}),
							updated(config, entry) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dt-changed-tag dt-updated-tag",
								children: t("promptDefaultUpdated")
							}),
							unsaved(`part/${entry.key}`)
						] }))),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-nav-group",
							children: t("promptSkillsGroup")
						}),
						Object.keys(config.skills).map((skill) => item(`skill/${skill}`, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [sectionLabel(t, view, `skill/${skill}`), unsaved(`skill/${skill}`)] }))),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
							className: "dt-add-skill",
							onSubmit: add,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
									value: name,
									placeholder: t("promptSkillName"),
									"aria-label": t("promptAddSkill"),
									spellCheck: false,
									onChange: (event) => {
										setName(event.target.value);
										setInvalid(false);
									}
								}),
								invalid && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "dt-error",
									role: "alert",
									children: t("promptSkillNameInvalid")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "sm",
									type: "submit",
									icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "plus" }),
									children: t("promptAddSkillAction")
								})
							]
						})
					]
				}), part ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BuiltInEditor, {
					config,
					view,
					part,
					onEdit
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TeamEditor, {
					config,
					view,
					selected,
					onSelect,
					onEdit
				})]
			});
		}
		/** Whether an override was edited from a built-in text that has changed since. */
		const updated = (config, part) => {
			const override = config.overrides?.[part.key];
			return !!override?.base && override.base !== part.base;
		};
		function TeamEditor({ config, view, selected, onSelect, onEdit }) {
			const { t } = usePanel();
			const text = sectionText(config, selected) ?? "";
			const fallback = sectionText(view.defaults, selected);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-prompt-main",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dt-subhead",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
							className: "dt-section-title",
							children: sectionLabel(t, view, selected)
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dt-actions",
							children: isSkill(selected) ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "sm",
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "trash" }),
								onClick: () => {
									onEdit(withoutSkill(config, selected), { selection: "communication" });
									onSelect("communication");
								},
								children: t("remove")
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "sm",
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "refresh" }),
								disabled: fallback === text,
								onClick: () => onEdit(withSection(config, selected, fallback ?? ""), { from: { reset: selected } }),
								children: t("promptResetSection")
							})
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t(isSkill(selected) ? "promptReadBy.skill" : "promptReadBy.both") }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
						className: "dt-textarea dt-mono dt-editor",
						spellCheck: false,
						"aria-label": t("promptBody"),
						value: text,
						onChange: (event) => onEdit(withSection(config, selected, event.target.value))
					})
				]
			});
		}
		/**
		* A built-in part: its text, the team's override or the built-in one, with a reset; a template says which placeholders it
		* keeps; an override whose built-in text changed since shows the change and offers to keep the team's text or take the new one.
		*/
		function BuiltInEditor({ config, view, part, onEdit }) {
			const { t } = usePanel();
			const name = `part/${part.key}`;
			const reset = () => onEdit(withOverride(config, part, void 0), { from: { reset: name } });
			const base = config.overrides?.[part.key]?.base;
			const previous = view.defaultChanged.find((item) => item.part === part.key && item.base === base)?.previous;
			const readBy = part.key.startsWith("skill/") ? "promptReadBy.skill" : part.roles.length > 1 ? "promptReadBy.both" : `promptReadBy.${part.roles[0]}`;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-prompt-main",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dt-subhead",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
							className: "dt-section-title",
							children: sectionLabel(t, view, name)
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dt-actions",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "sm",
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "refresh" }),
								disabled: !config.overrides?.[part.key],
								onClick: reset,
								children: t("promptResetSection")
							})
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t(readBy) }),
					part.placeholders && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("promptTemplateHint", { placeholders: part.placeholders.join(t("listSeparator")) }) }),
					updated(config, part) && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "dt-default-updated",
						"aria-label": t("promptDefaultUpdated"),
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", { children: t("promptDefaultUpdated") }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("promptDefaultUpdatedHint") }),
							previous !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("promptDefaultUpdatedKnown") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Diff, { lines: lineDiff(previous, part.text) })] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("promptDefaultUpdatedUnknown") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Diff, { lines: lineDiff(partText(config, part), part.text) })] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: "dt-actions",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
									variant: "outline",
									size: "sm",
									onClick: () => onEdit(withOverride(config, part, partText(config, part), true)),
									children: t("promptKeepMine")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
									variant: "outline",
									size: "sm",
									onClick: reset,
									children: t("promptTakeDefault")
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
						className: "dt-textarea dt-mono dt-editor",
						spellCheck: false,
						"aria-label": t("promptBody"),
						value: partText(config, part),
						onChange: (event) => onEdit(withOverride(config, part, event.target.value))
					})
				]
			});
		}
		const KIND_LABEL = {
			team: "promptPartTeam",
			fixed: "promptPartFixed",
			generated: "promptPartGenerated"
		};
		function FullPrompt({ config, view, dirty, revision, onEdit }) {
			const { t, call, notify } = usePanel();
			const [target, setTarget] = (0, react.useState)("orchestrator");
			const [compare, setCompare] = (0, react.useState)(dirty ? "saved" : "default");
			const [preview, setPreview] = (0, react.useState)();
			const [error, setError] = (0, react.useState)();
			(0, react.useEffect)(() => {
				let active = true;
				call("POST prompts/preview", { body: config }).then((value) => {
					if (active) {
						setPreview({
							config,
							value
						});
						setError(void 0);
					}
				}, (failure) => {
					if (active) setError(failure);
				});
				return () => {
					active = false;
				};
			}, [call, config]);
			if (!preview || error) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoadState, {
				loading: true,
				error
			});
			const shown = dirty ? compare : "default";
			const team = isSkill(target) && Object.hasOwn(preview.config.skills, target.slice(6));
			const parts = isSkill(target) ? [{
				name: target,
				kind: team ? "team" : "fixed",
				...team ? {} : { key: target },
				text: preview.value.skills[target.slice(6)] ?? ""
			}] : preview.value.parts[target];
			const builtIn = (key) => view.parts.find((part) => part.key === key);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-subhead",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
						className: "dt-select dt-inline-select",
						"aria-label": t("promptPreviewTarget"),
						value: target,
						onChange: (event) => setTarget(event.target.value),
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: "orchestrator",
								children: valueLabel(t, "promptRole", "orchestrator")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: "worker",
								children: valueLabel(t, "promptRole", "worker")
							}),
							Object.keys(preview.value.skills).map((name) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
								value: `skill/${name}`,
								children: sectionLabel(t, view, `skill/${name}`)
							}, name))
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("promptFullState", {
						count: parts.length,
						chars: parts.reduce((sum, part) => sum + part.text.length, 0),
						state: dirty ? t("promptPreviewDraft") : t("promptPreviewSaved", { revision })
					}) }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedControl, {
						className: "dt-segmented dt-compare",
						label: t("promptCompare"),
						value: shown,
						options: [...dirty ? [{
							value: "saved",
							label: t("promptCompareSaved")
						}] : [], {
							value: "default",
							label: t("promptCompareDefault")
						}],
						onChange: setCompare
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "sm",
						icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "copy" }),
						onClick: () => {
							navigator.clipboard.writeText(parts.map((part) => part.text).join("\n\n")).then(() => notify(t("copied")));
						},
						children: t("promptCopyAll")
					})
				]
			}), parts.map((part) => {
				const { kind } = part;
				const text = sectionText(preview.config, part.name) ?? "";
				const entry = part.key === void 0 ? void 0 : builtIn(part.key);
				const from = (config) => kind === "team" ? partWith(part, sectionText(config, part.name) ?? "") : kind === "fixed" && entry ? partText(config, entry) : void 0;
				const base = from(shown === "saved" ? view.current.config : view.defaults);
				const edited = kind === "team" ? !isSkill(part.name) && text !== sectionText(view.defaults, part.name) : !!entry && !!preview.config.overrides?.[entry.key];
				const template = kind === "generated" && !!entry && preview.config.overrides?.[entry.key]?.text !== view.current.config.overrides?.[entry.key]?.text;
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
					className: "dt-preview-part",
					"data-editable": kind === "team" || entry !== void 0 || void 0,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dt-preview-head",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("b", { children: sectionLabel(t, view, entry ? `part/${entry.key}` : part.name) }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(KIND_LABEL[kind]) }),
							edited && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dt-changed-tag",
								children: t("promptChanged")
							}),
							(kind === "team" || entry) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dt-textlink",
								onClick: () => onEdit(entry ? `part/${entry.key}` : part.name),
								children: t("promptEditSource")
							})
						]
					}), base !== void 0 && base !== part.text ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Diff, { lines: lineDiff(base, part.text) }) : shown === "saved" && !template ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t(kind === "generated" ? "promptBuiltInFolded" : "promptSameAsSaved") }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
						className: "dt-pre",
						children: part.text
					})]
				}, part.name);
			})] });
		}
		function Diff({ lines }) {
			const { t } = usePanel();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("pre", {
				className: "dt-pre",
				children: lines.map((line, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react.Fragment, { children: line.kind === "fold" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dt-diff-fold",
					children: t("promptSameLines", { count: line.count })
				}), "\n"] }) : line.kind === "ins" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ins", { children: `${line.text}\n` }) : line.kind === "del" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("del", { children: `${line.text}\n` }) : `${line.text}\n` }, index))
			});
		}
		function PromptHistory({ view, from, onLoad }) {
			const { t, call } = usePanel();
			const [older, setOlder] = (0, react.useState)();
			const next = older ? older.next_offset : view.next_offset;
			const more = useAction(async (offset) => {
				const page = await call("GET prompts", { query: { offset } });
				setOlder({
					revisions: [...older?.revisions ?? [], ...page.revisions],
					next_offset: page.next_offset
				});
			});
			const load = useAction(async (revision) => {
				onLoad((await call("GET prompts", { query: { revision } })).current.config, { revision });
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-form",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("promptHistoryHint") }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: "dt-list",
						children: [...view.revisions, ...older?.revisions ?? []].map((version) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
							className: "dt-row",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dt-row-main",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dt-row-title",
									children: t("promptHistoryItem", {
										revision: version.revision,
										time: version.savedAt ? when(version.savedAt, t("lang")) : t("promptHistoryInitial"),
										source: valueLabel(t, "historySource", version.source)
									})
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "dt-row-meta",
									children: version.changed.length ? t("promptHistoryChanged", { parts: version.changed.map((name) => sectionLabel(t, view, name)).join(t("listSeparator")) }) : t("promptHistoryNone")
								})]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dt-row-actions",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
									variant: "outline",
									size: "sm",
									icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "history" }),
									disabled: load.busy || typeof from === "object" && "revision" in from && from.revision === version.revision,
									onClick: () => {
										load.run(version.revision);
									},
									children: t("promptRestore")
								})
							})]
						}, version.revision))
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dt-actions",
						children: [next !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
							variant: "outline",
							size: "sm",
							icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "chevron-down" }),
							disabled: more.busy,
							onClick: () => {
								more.run(next);
							},
							children: t("promptOlder")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
							variant: "outline",
							size: "sm",
							icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "refresh" }),
							onClick: () => onLoad(view.defaults, "defaults"),
							children: t("promptDefaults")
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dt-field",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("promptSessions") }), view.sessions.length ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
							className: "dt-changes dt-mono",
							children: view.sessions.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: t("promptSessionItem", {
								session: item.sessionId,
								revision: item.revision
							}) }, item.sessionId))
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("promptNoSessions") })]
					})
				]
			});
		}
		//#endregion
		//#region src/client/source.tsx
		/** Source status view (health, filtered Triggers, dropped replies) and Source settings cards. */
		function SourceCard({ source }) {
			const { t, call } = usePanel();
			const { running } = usePanelData();
			const { reload } = useSettings();
			const [advancedOpen, setAdvancedOpen] = (0, react.useState)(false);
			const refreshLabels = async () => {
				const { added } = await call("POST sources/:id/labels", { id: source.id });
				await reload();
				return added;
			};
			const draft = useBlockDraft(`source:${source.id}`, source.value, source.revision);
			const value = draft.value;
			const { problem, value: saved } = source;
			const changed = (key) => String(value.config[key] ?? "") !== String(saved.config[key] ?? "");
			const restarts = draft.dirty && source.restarts.some(changed);
			const description = localized(t, source.description);
			const field = (spec) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SourceField, {
				field: spec,
				value: value.config[spec.key],
				saved: saved.config[spec.key],
				labels: source.labels,
				refreshLabels,
				fact: spec.type === "fact" || !changed(spec.key) ? source.facts[spec.key] : void 0,
				onChange: (next) => draft.edit({
					...value,
					config: {
						...value.config,
						[spec.key]: next
					}
				})
			}, spec.key);
			const advanced = source.fields.filter((spec) => spec.advanced);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
				id: `dt-source-${source.id}`,
				className: "dt-card",
				onSubmit: (event) => {
					draft.submit(event);
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Fields, {
					disabled: draft.busy,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dt-card-head",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dt-row-main",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dt-row-title",
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dt-card-title",
											children: localized(t, source.title)
										}),
										description && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InfoTip, { text: description }),
										!source.installed && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Tag, {
											tone: "warning",
											children: t("sourceNotInstalled")
										})
									]
								})
							}), source.installed && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Switch, {
								checked: value.enabled,
								onChange: (enabled) => draft.edit({
									...value,
									enabled
								}),
								label: t("sourceEnable", { name: localized(t, source.title) })
							})]
						}),
						problem && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dt-row-buttons",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "dt-error",
								role: "status",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SetupMessage, {
									problem,
									lead: true
								})
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CheckSetupButton, {})]
						}),
						!source.installed && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("sourceNotInstalledHint") }),
						source.installed && source.fields.filter((spec) => !spec.advanced).map(field),
						source.installed && advanced.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DisclosureRow, {
							icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "settings" }),
							title: t("advanced"),
							open: advancedOpen,
							onToggle: () => setAdvancedOpen(!advancedOpen),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dt-disclosure-body",
								children: advanced.map(field)
							})
						})
					]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SaveBar, {
					...draft,
					status: restarts && running > 0 ? t("restartInterrupts", { count: running }) : void 0,
					onDiscard: draft.discard
				})]
			});
		}
		function SourceSettings({ focus }) {
			const { sources } = useSettings().settings;
			(0, react.useEffect)(() => {
				if (focus) document.getElementById(`dt-source-${focus}`)?.scrollIntoView?.({ block: "start" });
			}, [focus]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-form",
				children: [sources.map((source) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SourceCard, { source }, source.id)), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfigHistory, { blocks: ["source:"] })]
			});
		}
		function DroppedReplies({ items }) {
			const { t, navigate } = usePanel();
			const [open, setOpen] = (0, react.useState)(false);
			const target = (item) => item.ticket ? {
				route: {
					page: "execution",
					id: item.ticket.id
				},
				name: item.ticket.title
			} : item.thread ? {
				route: {
					page: "trigger",
					id: item.thread
				},
				name: t("term.thread")
			} : void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DisclosureRow, {
				icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "dismiss" }),
				title: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
					t("sourceDroppedTitle"),
					" ",
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dt-count",
						children: items.length
					})
				] }),
				open,
				onToggle: () => setOpen(!open),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-disclosure-body",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("sourceDroppedHint") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: "dt-list",
						children: items.map((item) => {
							const link = target(item);
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
								className: "dt-row",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Dot, { state: "idle" }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "dt-row-main",
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "dt-row-title dt-line",
										children: readableMarkers(t, item.preview) || t("empty")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "dt-row-meta",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Tag, {
												tone: "neutral",
												children: reasonLabel(t, item.dropped.reason)
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(When, { at: item.dropped.at }),
											link && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: "dt-textlink",
												onClick: () => navigate(link.route),
												children: link.name
											})
										]
									})]
								})]
							}, item.id);
						})
					})]
				})
			});
		}
		function SourceRow({ source }) {
			const { t, navigate } = usePanel();
			const { setup } = usePanelData();
			const [filteredOpen, setFilteredOpen] = (0, react.useState)(false);
			const { problem, dropped } = source;
			const { dot, label: state } = sourceMark(t, source.state);
			const { received, filtered, lastAt } = source.stats;
			const notes = source.enabled && !problem && !setup?.problem ? source.health.filter((item) => item.state === "error" || item.state === "paused") : [];
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
				className: "dt-row",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Dot, {
					state: dot,
					label: state
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-row-main",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dt-row-title",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dt-row-name",
								children: localized(t, source.title)
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "dt-status-text",
								"data-state": dot,
								children: state
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dt-row-meta",
							children: [
								received > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelValue, {
									label: t("sourceReceivedLabel"),
									value: received
								}),
								filtered > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelValue, {
									label: t("sourceFilteredLabel"),
									value: filtered
								}),
								lastAt && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelValue, {
									label: t("sourceLatestLabel"),
									value: when(lastAt, t("lang"))
								})
							]
						}),
						problem && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
							className: "dt-error",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SetupMessage, {
									problem,
									lead: true
								}),
								" ",
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "dt-textlink",
									onClick: () => navigate(settingsRoute("source", { source: source.id })),
									children: t("sourceOpenSettings")
								})
							]
						}),
						notes.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
							className: item.state === "error" ? "dt-error dt-clamp" : "dt-hint dt-clamp",
							children: [
								valueLabel(t, "health", item.name),
								t("labelSeparator"),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: item.code ? void 0 : "dt-mono",
									children: healthText(t, item)
								})
							]
						}, item.name)),
						source.filtered.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DisclosureRow, {
							icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "filter" }),
							title: t("sourceFilteredTitle"),
							open: filteredOpen,
							onToggle: () => setFilteredOpen(!filteredOpen),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dt-disclosure-body",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
									className: "dt-list",
									children: source.filtered.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
										className: "dt-row",
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Dot, { state: "idle" }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "dt-row-main",
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "dt-row-title",
												children: [
													actorName(t, item.actor),
													t("labelSeparator"),
													readableMarkers(t, item.preview) || t("empty")
												]
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "dt-row-meta",
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Tag, {
													tone: "neutral",
													children: reasonLabel(t, item.reason)
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(When, { at: item.at })]
											})]
										})]
									}, item.id))
								})
							})
						}),
						dropped.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DroppedReplies, { items: dropped })
					]
				})]
			});
		}
		function SourceStatus() {
			const { t, call, navigate } = usePanel();
			const { setup } = usePanelData();
			const { data, error } = usePoll(() => call("GET sources"), []);
			const elsewhere = setup?.problem?.place === "deployment" ? setup.problem : void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-form",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusHead, {
						hint: t("sourceStatusIntro"),
						settings: "source"
					}),
					elsewhere && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
						className: "dt-error",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SetupMessage, {
								problem: elsewhere,
								lead: true
							}),
							" ",
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dt-textlink",
								onClick: () => navigate(setupPage(elsewhere.place)),
								children: t("setupFixLink")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoadState, {
						error,
						loading: !data
					}),
					data && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: "dt-list",
						children: data.map((source) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SourceRow, { source }, source.id))
					})
				]
			});
		}
		//#endregion
		//#region src/client/settings.tsx
		const STAGE_GROUPS = [
			"source",
			"eval",
			"execution"
		];
		function SettingsPage({ group, query, state, deploymentForm }) {
			const { t, navigate } = usePanel();
			const content = (() => {
				switch (group) {
					case "source": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsProvider, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SourceSettings, { ...query.source ? { focus: query.source } : {} }) });
					case "eval": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsProvider, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EvalSettings, { version: query.version }) });
					case "execution": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsProvider, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ExecutionSettings, {}) });
					case "prompts": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PromptsPage, {});
					case "deployment": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DeploymentPage, {
						setup: state.setup,
						form: deploymentForm
					});
				}
			})();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-settings",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("nav", {
					className: "dt-settings-nav",
					"aria-label": t("tab.settings"),
					children: SETTINGS_GROUPS.map((value) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "dt-settings-link",
						"data-stage": STAGE_GROUPS.includes(value) || void 0,
						"aria-current": value === group ? "page" : void 0,
						onClick: () => navigate(settingsRoute(value), true),
						children: t(`settingsGroup.${value}`)
					}, value))
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-settings-body",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
						className: "dt-settings-title",
						children: t(`settingsGroup.${group}`)
					}), content]
				})]
			});
		}
		//#endregion
		//#region src/client/thread.tsx
		/** Thread detail page: Trigger timeline with gap-free pagination, Decisions, subscribed Tickets, and correlated Threads. */
		/** Disposition tags for a Trigger; omits `ignore` (the common case) and suppresses fanout tags when every target Ticket is already listed in `subscribed`. */
		function triggerTags(t, trigger, subscribed) {
			const d = trigger.disposition;
			const tags = [];
			if (d.queued) tags.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Tag, {
				tone: "info",
				children: t("dispositionQueued")
			}, "q"));
			else if (d.evaluating) tags.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Tag, {
				tone: "info",
				children: t("dispositionEvaluating")
			}, "e"));
			else if (d.filtered) tags.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Tag, {
				tone: "neutral",
				children: t("tagFiltered", { reason: reasonLabel(t, d.filtered) })
			}, "f"));
			else if (d.decision && d.decision.outcome !== "ignore") {
				const { tone, label } = decisionMark(t, d.decision.outcome);
				tags.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Tag, {
					tone,
					children: label
				}, "d"));
			}
			if (d.delivered) tags.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Tag, {
				tone: "info",
				title: t("dispositionDeliveredHint"),
				children: t("dispositionDelivered")
			}, "o"));
			else if (d.fanout.length && !(subscribed && d.fanout.every((id) => subscribed.has(id)))) tags.push(/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Tag, {
				tone: "info",
				children: t("dispositionFanout", { count: d.fanout.length })
			}, "o"));
			return tags;
		}
		function TriggerItem({ trigger, earlier, target, subscribed, requeue }) {
			const { t, navigate } = usePanel();
			const ticketId = trigger.disposition.decision?.ticketId;
			const scroll = (element) => {
				if (element && target === trigger.id && !element.dataset.scrolled) {
					element.dataset.scrolled = "1";
					element.scrollIntoView?.({ block: "center" });
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
				id: `trigger-${trigger.id}`,
				className: `dt-event${target === trigger.id ? " dt-highlight" : ""}${trigger.human ? "" : " dt-event-quiet"}`,
				ref: scroll,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dt-event-foot",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", {
							className: "dt-event-actor",
							children: actorName(t, trigger.actor)
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(When, { at: trigger.at })]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(ClampText, { text: readableMarkers(t, trigger.text || trigger.preview) }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Earlier, { items: earlier }),
					trigger.disposition.handbacks.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("handedBack", {
						ticket: item.title,
						reason: item.reason
					}) }, item.ticketId)),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dt-event-foot",
						children: [
							triggerTags(t, trigger, subscribed),
							ticketId && !subscribed.has(ticketId) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "dt-textlink dt-icon-link",
								onClick: () => navigate({
									page: "execution",
									id: ticketId
								}),
								children: t("openTicket")
							}),
							requeue && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "dt-textlink dt-icon-link dt-reveal",
								disabled: requeue.busy,
								"aria-busy": requeue.busy,
								onClick: requeue.run,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
									name: "refresh",
									size: 13
								}), t("requeue")]
							})
						]
					})
				]
			});
		}
		const overlaps = (some, others) => some.some((item) => others.some((other) => other.id === item.id));
		const byTime = (triggers) => [...new Map(triggers.map((item) => [item.id, item])).values()].sort((a, b) => a.at.localeCompare(b.at));
		const gapBetween = (newest, older) => !!older && newest.earlier !== null && !overlaps(newest.timeline, older.triggers);
		function mergeTimeline(newest, older) {
			if (!older || newest.earlier === null || gapBetween(newest, older)) return newest;
			return {
				...newest,
				timeline: byTime([...older.triggers, ...newest.timeline]),
				earlier: older.cursor
			};
		}
		const PAGE = 50;
		/**
		* Manage a Thread's timeline across live polling, deep-linked `target` Triggers, and manual pagination.
		* Fills any gap between the latest polled page and older loaded pages before merging so the timeline remains contiguous.
		*/
		function useThreadTimeline(key, target) {
			const { call, notify } = usePanel();
			const [older, setOlder] = (0, react.useState)();
			const { data: newest, error, reload } = usePoll(() => call("GET threads/:key", {
				key,
				query: { limit: PAGE }
			}), [key]);
			const data = newest && mergeTimeline(newest, older);
			const read = (id) => !!newest?.timeline.some((item) => item.id === id) || !!older?.triggers.some((item) => item.id === id);
			const missing = !!target && !!newest && !read(target);
			(0, react.useEffect)(() => {
				if (!missing) return;
				let active = true;
				call("GET threads/:key", {
					key,
					query: {
						limit: PAGE,
						around: target
					}
				}).then((page) => {
					if (active) setOlder({
						triggers: page.timeline,
						cursor: page.earlier
					});
				}, (failure) => {
					if (active) notify(errorText(failure));
				});
				return () => {
					active = false;
				};
			}, [
				missing,
				call,
				key,
				target,
				notify
			]);
			const gap = !!newest && gapBetween(newest, older);
			(0, react.useEffect)(() => {
				if (!gap || !newest || !older) return;
				let active = true;
				const fill = async () => {
					let run = newest.timeline, cursor = newest.earlier;
					while (cursor !== null && !overlaps(run, older.triggers)) {
						const page = await call("GET threads/:key", {
							key,
							query: {
								limit: PAGE,
								before: cursor
							}
						});
						run = [...page.timeline, ...run];
						cursor = page.earlier;
					}
					if (active) setOlder({
						triggers: byTime([...older.triggers, ...run]),
						cursor: overlaps(run, older.triggers) ? older.cursor : cursor
					});
				};
				fill().catch((failure) => {
					if (active) notify(errorText(failure));
				});
				return () => {
					active = false;
				};
			}, [
				gap,
				newest,
				older,
				call,
				key,
				notify
			]);
			return {
				data,
				error,
				reload,
				earlier: useAction(async (shown) => {
					const page = await call("GET threads/:key", {
						key,
						query: {
							limit: PAGE,
							before: shown.earlier
						}
					});
					setOlder({
						triggers: [...page.timeline, ...shown.timeline],
						cursor: page.earlier
					});
				})
			};
		}
		function ThreadPage({ id, target }) {
			const { t, call, navigate, notify } = usePanel();
			const [decisionsOpen, setDecisionsOpen] = (0, react.useState)(false);
			const { data, error, reload, earlier } = useThreadTimeline(id, target);
			const requeue = useAction(async (trigger) => {
				if (!(await call("POST triggers/:id/requeue", { id: trigger })).queued) notify(t("requeueAlready"));
			}, { reload });
			if (!data) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PageHead, { title: t("term.thread") }), error instanceof ApiError && error.missing ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("threadNotFound") }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoadState, {
				error,
				loading: true
			})] });
			const subscribed = new Set(data.tickets.map((ticket) => ticket.id));
			const sender = (trigger) => !trigger.human && trigger.id !== target ? `${trigger.actor.source}:${trigger.actor.id}` : void 0;
			const unsubscribe = async () => {
				if ((await call("POST threads/:key/unsubscribe", { key: data.key })).context_delivery === "pending") notify(t("unsubscribePending"));
				await reload();
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PageHead, {
					title: readableMarkers(t, data.title),
					children: data.url && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ActionLink, {
						href: data.url,
						children: t("openOriginal")
					})
				}),
				error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoadState, {
					error,
					loading: false
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-row-meta dt-status-line",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: valueLabel(t, "source", data.source) }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("threadLatest", { time: when(data.lastAt, t("lang")) }) }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("threadCreated", { time: when(data.createdAt, t("lang")) }) })
					]
				}),
				data.evaluating && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dt-banner",
					children: t("evaluatingBanner", {
						count: data.evaluating.triggers,
						strength: valueLabel(t, "strength", data.evaluating.strength),
						deadline: when(data.evaluating.deadline, t("lang"))
					})
				}),
				data.pollError && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
					className: "dt-error dt-clamp",
					children: t("pollFailed", { error: data.pollError })
				}),
				data.tickets.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Section, {
					title: t("subscribedTickets"),
					count: data.tickets.length,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: "dt-list",
						children: data.tickets.map((ticket) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TicketLine, {
							ticket,
							context: data.context.includes(ticket.id)
						}, ticket.id))
					})
				}),
				data.decisions.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DisclosureRow, {
					icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "decision" }),
					title: t("threadDecisions", { count: data.decisions.length }),
					open: decisionsOpen,
					onToggle: () => setDecisionsOpen(!decisionsOpen),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dt-disclosure-body",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
							className: "dt-list",
							children: data.decisions.map((decision) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DecisionLine, { decision }, decision.id))
						})
					})
				}),
				data.correlated.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Section, {
					title: t("term.correlation"),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: "dt-plain-list",
						children: data.correlated.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dt-textlink",
							onClick: () => navigate({
								page: "trigger",
								id: item.key
							}),
							children: readableMarkers(t, item.title)
						}) }, item.key))
					})
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Section, {
					title: t("timeline"),
					count: t("newestFirst"),
					children: [data.timeline.length ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ol", {
						className: "dt-timeline",
						children: automatedRuns(data.timeline.slice().reverse(), sender).map(({ item, earlier: folded }) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TriggerItem, {
							trigger: item,
							earlier: folded,
							target,
							subscribed,
							requeue: item.actions.requeue ? {
								busy: requeue.busy,
								run: () => {
									requeue.run(item.id);
								}
							} : void 0
						}, item.id))
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("noTriggers") }), data.earlier && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
						variant: "outline",
						size: "sm",
						icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
							name: "chevron-down",
							size: 14
						}),
						disabled: earlier.busy,
						onClick: () => {
							earlier.run(data);
						},
						children: t("loadEarlier")
					}) })]
				}),
				data.tickets.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-danger-zone",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dt-hint",
						children: t("unsubscribeHint")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfirmButton, {
						variant: "outline",
						icon: "unsubscribe",
						label: t("unsubscribe"),
						title: t("unsubscribeTitle"),
						message: t("unsubscribeConfirm", { title: data.title }),
						onConfirm: unsubscribe
					})]
				})
			] });
		}
		//#endregion
		//#region src/client/ticket.tsx
		/** Ticket detail page: stage and actions, Mandate details, undelivered/delivered Inputs, subscribed Threads, and Assignments. */
		function InputLine({ input, earlier = [] }) {
			const { t, navigate } = usePanel();
			const trigger = input.kind === "trigger" ? input.trigger : void 0;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
				className: "dt-row",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Dot, {
					state: input.delivered ? "idle" : "warning",
					label: input.delivered ? t("inputDelivered") : t("inputUndelivered")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-row-main",
					children: [
						trigger ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-row-title",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "dt-open",
								onClick: () => navigate({
									page: "trigger",
									id: trigger.thread,
									query: { trigger: trigger.id }
								}),
								children: [
									actorName(t, trigger.actor),
									t("labelSeparator"),
									readableMarkers(t, trigger.preview) || t("empty")
								]
							})
						}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-row-title",
							children: valueLabel(t, "input", input.kind)
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dt-row-meta",
							children: [input.kind === "trigger" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: valueLabel(t, "input", input.kind) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(When, { at: input.at })]
						}),
						(input.kind === "text" || input.kind === "note") && input.text && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-row-quote",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MarkdownLite, { text: input.text })
						}),
						trigger?.handback && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("inputHandedBack", { reason: trigger.handback.reason }) }),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Earlier, { items: earlier })
					]
				})]
			});
		}
		function InputList({ inputs }) {
			const sender = (input) => input.kind === "trigger" && input.trigger && !input.trigger.human ? `${input.trigger.actor.source}:${input.trigger.actor.id}` : void 0;
			const shown = (input) => ({
				id: input.id,
				at: input.at,
				preview: input.kind === "trigger" ? input.trigger?.preview ?? "" : ""
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
				className: "dt-list",
				children: automatedRuns(inputs, sender).map((run) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InputLine, {
					input: run.item,
					earlier: run.earlier.map(shown)
				}, run.item.id))
			});
		}
		function Details({ icon, title, open = false, children }) {
			const [shown, setShown] = (0, react.useState)(open);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DisclosureRow, {
				icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: icon }),
				title,
				open: shown,
				onToggle: () => setShown(!shown),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dt-disclosure-body",
					children
				})
			});
		}
		function Assignments({ ticket }) {
			const { t } = usePanel();
			const report = (state) => t("assignmentReportShort", { state: valueLabel(t, "report", state) });
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
				className: "dt-list",
				children: ticket.assignments.slice().reverse().map((item, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
					className: "dt-row",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Dot, {
							state: item.state === "running" ? reportDot(item.report?.state) : "idle",
							label: valueLabel(t, "assignment", item.state)
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "dt-row-main",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "dt-row-title",
								children: t("assignmentNumber", { number: ticket.assignments.length - index })
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "dt-row-meta",
								children: [
									item.turnEndedAt && item.report ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Tag, {
										tone: "neutral",
										children: report(item.report.state)
									}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Tag, {
										tone: item.state === "running" ? "info" : "neutral",
										children: valueLabel(t, "assignment", item.state)
									}),
									item.state !== "running" && item.report && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: report(item.report.state) }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("assignmentSpan", {
										from: when(item.startedAt ?? item.createdAt, t("lang")),
										to: when(item.endedAt ?? item.turnEndedAt, t("lang")) || t("now")
									}) }),
									item.endedReason && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: reasonLabel(t, item.endedReason) })
								]
							})]
						}),
						item.ref && item.ref !== ticket.sessionId && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-row-actions",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SessionButton, {
								variant: "outline",
								sessionId: item.ref
							})
						})
					]
				}, item.id))
			});
		}
		function MandateDetails({ ticket, actor }) {
			const { t, navigate } = usePanel();
			const { mandate, decision } = ticket;
			const fact = (item) => {
				if (item.name === "legacyAuthority") return valueLabel(t, "legacy", item.value);
				if (item.name === "mode" || item.name === "addressed") return valueLabel(t, item.name, item.value);
				if (item.name === "admission") return valueLabel(t, "admissionCell", item.value);
				if (item.name === "rules") return item.value.map((rule) => rule.name).join(t("listSeparator"));
				return item.name === "sender" ? item.value : t("yes");
			};
			const { legacy } = ticket.basis;
			const facts = ticket.basis.facts.filter((item) => !(item.name === "sender" && item.value === actor));
			const direction = decision?.direction;
			const rows = decision ? [[t("term.trigger"), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "dt-trigger-link",
				onClick: () => navigate({
					page: "trigger",
					id: decision.thread,
					query: { trigger: decision.triggerIds[0] ?? "" }
				}),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "dt-trigger-text",
					children: readableMarkers(t, decision.preview) || t("empty")
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: "dt-row-meta",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
						valueLabel(t, "source", mandate.actor.source),
						" · ",
						actor
					] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(When, { at: decision.at })]
				})]
			})], [t("term.decision"), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-kv-stack",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: decisionMark(t, decision.outcome).label }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: reasonLabel(t, decision.reason) }),
					decision.rules.map((rule) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t(rule.matched ? "ruleMatched" : "ruleUnmatched", {
						rule: rule.name,
						reason: rule.reason
					}) }, rule.id)),
					direction && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Hint, { children: [
						t("directionLine", {
							intent: t(direction.implementation_requested ? "intentYes" : "intentNo"),
							basis: valueLabel(t, "targetBasis", direction.target_basis),
							design: t(direction.requires_design_decision ? "designNeeded" : "designNotNeeded")
						}),
						" ",
						t("directionEvidence", { evidence: direction.evidence })
					] })
				]
			})]] : [];
			const version = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: "dt-textlink dt-mono",
				onClick: () => navigate(settingsRoute("eval", { version: mandate.policyVersion })),
				children: mandate.policyVersion.slice(0, 8)
			});
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Section, {
				title: t("mandateDetails"),
				icon: "shield",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(KeyValues, { rows: [
					...rows,
					[t("term.scope"), legacy ? t("legacyScopeShort") : mandate.scope || t("empty")],
					...facts.map((item) => [valueLabel(t, "basis", item.name), fact(item)]),
					...legacy ? [] : [[t("policyVersion"), version]]
				] })
			});
		}
		function TicketPage({ id }) {
			const { t, call } = usePanel();
			const { data, error, reload } = usePoll(() => call("GET tickets/:id", { id }), [id]);
			const after = async (request) => {
				await request;
				await reload();
			};
			if (!data) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(PageHead, { title: t("term.ticket") }), error instanceof ApiError && error.missing ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("ticketNotFound") }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoadState, {
				error,
				loading: true
			})] });
			const status = ticketMark(t, data);
			const actor = actorName(t, data.mandate.actor);
			const { legacy } = data.basis;
			const undelivered = data.inputs.filter((input) => !input.delivered);
			const failedText = /^(?:\w+Error|Error)\b[:：]/.test(data.summary);
			const failed = data.stage === "person" && data.action === "failed";
			const opening = data.threads.find((thread) => thread.url);
			const ended = data.ended && (() => {
				const outcome = valueLabel(t, "outcome", data.ended.outcome), reason = reasonLabel(t, data.ended.reason), time = when(data.ended.at, t("lang"));
				return reason ? t("endedAt", {
					time,
					outcome,
					reason
				}) : t("endedAtShort", {
					time,
					outcome
				});
			})();
			const channel = data.channels[0];
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(PageHead, {
					title: data.title,
					children: [
						opening?.url && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ActionLink, {
							href: opening.url,
							children: t("openThread", { source: valueLabel(t, "source", opening.source) })
						}),
						data.actions.retry && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfirmButton, {
							variant: "outline",
							icon: "refresh",
							label: t("retry"),
							title: t("retryTitle"),
							message: t("retryConfirm", { title: data.title }),
							onConfirm: () => after(call("POST tickets/:id/retry", { id }))
						}),
						data.sessionId && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SessionButton, {
							variant: "outline",
							sessionId: data.sessionId
						})
					]
				}),
				error && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoadState, {
					error,
					loading: false
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-row-meta dt-status-line",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StageMark, {
							state: status.dot,
							icon: status.icon,
							label: status.label
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelValue, {
							label: t("ticketMandateLabel"),
							value: valueLabel(t, "strength", data.mandate.strength)
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelValue, {
							label: t("ticketActorLabel"),
							value: `${valueLabel(t, "source", data.mandate.actor.source)} · ${actor}`
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelValue, {
							label: t("ticketUpdatedLabel"),
							value: when(data.updatedAt, t("lang"))
						})
					]
				}),
				ended && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: ended }),
				data.attention && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-banner",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "dt-banner-label",
							children: t("attentionPrefix")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(MarkdownLite, { text: data.attention.question }),
						channel && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: "dt-banner-actions",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ActionLink, {
								href: channel.url,
								icon: "message",
								children: t("answerIn", { source: valueLabel(t, "source", channel.source) })
							})
						})
					]
				}),
				data.actions.retry && data.summary && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
					className: `dt-banner${failed ? " dt-danger" : ""}${failedText ? " dt-mono" : ""}`,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dt-banner-label",
						children: t(failed ? "failedPrefix" : "blockedPrefix")
					}), data.summary]
				}),
				data.deliveryError && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
					className: "dt-banner dt-danger dt-mono",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dt-banner-label",
						children: t("deliveryFailedPrefix")
					}), data.deliveryError]
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(MandateDetails, {
					ticket: data,
					actor
				}),
				undelivered.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Section, {
					title: t("undeliveredInputs"),
					count: undelivered.length,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: data.deliveryError ? t("inputRetryHint") : data.paused ? t("inputPausedHint") : t("inputWaitingHint") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InputList, { inputs: undelivered })]
				}),
				data.threads.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Section, {
					title: t("subscribedThreads"),
					count: data.threads.length,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
						className: "dt-list",
						children: data.threads.map((thread) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ThreadLine, {
							thread,
							ticketId: data.id,
							context: thread.context
						}, thread.key))
					})
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-details",
					children: [
						data.assignments.length > 1 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Details, {
							icon: "queue",
							title: `${t("term.assignment")} · ${data.assignments.length}`,
							open: true,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Assignments, { ticket: data })
						}),
						data.environment.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Details, {
							icon: "settings",
							title: t("term.environment"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("table", {
								className: "dt-table",
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("tbody", { children: data.environment.map((variable) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", {
									title: localized(t, variable.description),
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
										className: "dt-mono",
										children: variable.key
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", {
										className: "dt-mono",
										children: variable.value || /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: "dt-hint",
											children: t("empty")
										})
									})]
								}, variable.key)) })
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Details, {
							icon: "message",
							title: t("term.channel"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
								className: "dt-plain-list",
								children: data.channels.map((item, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ExternalLink, {
									href: item.url,
									icon: item.source === "github" ? "pull" : "message",
									children: localized(t, item.label)
								}) }, index))
							})
						}),
						data.inputs.length > undelivered.length && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Details, {
							icon: "inbox",
							title: t("deliveredInputs", { count: data.inputs.length - undelivered.length }),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InputList, { inputs: data.inputs.filter((input) => input.delivered) })
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Details, {
							icon: "hash",
							title: t("identifiers"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(KeyValues, { rows: [
								[t("ticketId"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dt-mono",
									children: data.id
								})],
								[t("executionDirectory"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dt-mono",
									children: data.directory ?? t("empty")
								})],
								...legacy && data.mandate.scope ? [[t("legacyAssignment"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dt-mono dt-clamp",
									children: data.mandate.scope
								})]] : []
							] })
						})
					]
				}),
				data.actions.stop && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-danger-zone",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dt-hint",
						children: t("stopHint")
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConfirmButton, {
						variant: "outline",
						label: t("stop"),
						title: t("stopConfirmTitle"),
						message: t("stopConfirm", { title: data.title }),
						onConfirm: () => after(call("POST tickets/:id/stop", { id }))
					})]
				})
			] });
		}
		//#endregion
		//#region src/client/trigger.tsx
		/** Trigger status view listing Threads filtered by subscription and evaluation activity. */
		function TriggerStatus({ filter }) {
			const { t, call, navigate } = usePanel();
			const [limit, setLimit] = (0, react.useState)(20);
			const { data, error } = usePoll(() => call("GET threads", { query: {
				filter,
				limit
			} }), [filter, limit]);
			const go = (next) => {
				setLimit(20);
				navigate({
					page: "trigger",
					query: next !== "subscribed" ? { filter: next } : {}
				}, true);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(StatusHead, { hint: t("triggerIntro") }),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: "dt-filters",
					children: THREAD_FILTERS.map((value) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Pill, {
						active: filter === value,
						onClick: () => go(value),
						children: t(`threadFilter.${value}`)
					}, value))
				}),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoadState, {
					error,
					loading: !data
				}),
				data && (data.items.length ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
					className: "dt-list",
					children: data.items.map((thread) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ThreadLine, { thread }, thread.key))
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Hint, { children: t("threadsNone") })),
				data?.next_offset != null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LoadMore, { onMore: () => setLimit(limit + 20) })
			] });
		}
		//#endregion
		//#region src/client/app.tsx
		/** Root panel shell: header with global search and glossary, top-level navigation tabs, and active route view. */
		function Glossary({ open, onClose }) {
			const { t } = usePanel();
			const chinese = t("tab.overview") === zh["tab.overview"];
			const [own, other] = chinese ? [zh, en] : [en, zh];
			const heading = (group) => t(group === "roles" ? "glossaryGroup.roles" : `tab.${group}`);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Modal, {
				className: "dt-glossary-modal",
				open,
				onClose,
				title: t("glossary"),
				closeLabel: t("close"),
				description: t("glossaryIntro"),
				footer: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
					variant: "primary",
					onClick: onClose,
					children: t("close")
				}),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-glossary-body",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("table", {
							className: "dt-glossary",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t(chinese ? "glossaryChinese" : "glossaryEnglish") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t(chinese ? "glossaryEnglish" : "glossaryChinese") }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", { children: t("glossaryMeaning") })
							] }) }), Object.entries(GLOSSARY).map(([group, keys]) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tbody", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("th", {
								colSpan: 3,
								scope: "rowgroup",
								className: "dt-glossary-group",
								children: heading(group)
							}) }), keys.map((key) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: own[`term.${key}`] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: other[`term.${key}`] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("td", { children: own[`meaning.${key}`] })
							] }, key))] }, group))]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dt-legend-title",
							children: t("legendTitle")
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
							className: "dt-legend",
							children: [
								"done",
								"ongoing",
								"warning",
								"error",
								"idle"
							].map((state) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Dot, { state }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t(`legend.${state}`) })] }, state))
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dl", {
							className: "dt-values",
							children: Object.entries(GLOSSARY_VALUES).map(([group, values]) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: { display: "contents" },
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("dt", { children: own[`term.${group}`] }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("dd", { children: values.map((key) => `${own[key]} ${other[key]}`).join(" · ") })]
							}, group))
						})
					]
				})
			});
		}
		function Highlight({ text, query }) {
			const index = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
			if (index < 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react_jsx_runtime.Fragment, { children: text });
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
				text.slice(0, index),
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("mark", {
					className: "dt-mark",
					children: text.slice(index, index + query.length)
				}),
				text.slice(index + query.length)
			] });
		}
		function Result({ name, open, children }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", {
				className: "dt-row dt-link",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-row-main",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dt-row-title",
						children: open ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "dt-open",
							onClick: open,
							children: name
						}) : name
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dt-row-meta",
						children
					})]
				})
			});
		}
		function SearchResults({ result, query, onClose }) {
			const { t, navigate } = usePanel();
			const { setup } = usePanelData();
			const empty = !result.items.length && !result.threads.length && !result.tickets.length;
			const counts = {
				tickets: result.tickets.length,
				threads: result.threads.length,
				items: result.items.length
			};
			const go = (route) => () => {
				onClose();
				navigate(route);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "dt-search-results",
				role: "region",
				"aria-label": t("searchLabel"),
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-search-head",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "dt-hint",
						children: empty ? t(setup?.accounts?.feishu ? "searchNone" : "searchNoneGithub") : t(result.items.length >= 20 ? "searchFoundCapped" : "searchFound", counts)
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "sm",
						icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
							name: "close",
							size: 14
						}),
						"aria-label": t("close"),
						onClick: onClose
					})]
				}), !empty && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("ul", {
					className: "dt-list",
					children: [
						result.tickets.map((ticket) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Result, {
							name: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Highlight, {
								text: ticket.title,
								query
							}),
							open: go({
								page: "execution",
								id: ticket.id
							}),
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("term.ticket") }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: ticket.stage === "ended" ? t("ticket.ended") : ticketMark(t, ticket).label })]
						}, ticket.id)),
						result.threads.map((thread) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Result, {
							name: readableMarkers(t, thread.title),
							open: go({
								page: "trigger",
								id: thread.key
							}),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("term.thread") })
						}, thread.key)),
						result.items.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(Result, {
							name: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Highlight, {
								text: readableMarkers(t, item.preview) || t("empty"),
								query
							}),
							open: item.filtered === void 0 ? go({
								page: "trigger",
								id: item.threads[0],
								query: { trigger: item.id }
							}) : void 0,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: valueLabel(t, "source", item.source) }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: actorName(t, item.actor) }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(When, { at: item.at }),
								item.threadTitle && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: "dt-ellipsis",
									children: t("inThread", { thread: readableMarkers(t, item.threadTitle) })
								}),
								item.filtered !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("searchFiltered", { reason: reasonLabel(t, item.filtered) }) })
							]
						}, item.id))
					]
				})]
			});
		}
		function Header({ masterId }) {
			const { t, call, openSession, notify } = usePanel();
			const [glossary, setGlossary] = (0, react.useState)(false);
			const [query, setQuery] = (0, react.useState)("");
			const [result, setResult] = (0, react.useState)();
			const latest = (0, react.useRef)(0);
			const show = (value) => {
				latest.current++;
				setResult(value);
			};
			const search = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				if (!result) return;
				const close = (event) => {
					if (!search.current?.contains(event.target)) show();
				};
				document.addEventListener("pointerdown", close);
				return () => {
					document.removeEventListener("pointerdown", close);
				};
			}, [result]);
			const submit = (event) => {
				event.preventDefault();
				const text = query.trim();
				if (!text) {
					show();
					return;
				}
				const request = ++latest.current;
				call("GET search", { query: { q: text } }).then((value) => {
					if (request === latest.current) setResult({
						query: text,
						value
					});
				}, (failure) => {
					if (request === latest.current) notify(errorText(failure));
				});
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
				className: "dt-head",
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: "dt-head-title",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h1", {
							className: "dt-title",
							children: t("title")
						})
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "dt-toolbar",
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
								ref: search,
								className: "dt-search",
								role: "search",
								onSubmit: submit,
								onKeyDown: (event) => {
									if (event.key === "Escape") show();
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Input, {
									type: "search",
									icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "search" }),
									value: query,
									placeholder: t("searchPlaceholder"),
									"aria-label": t("searchLabel"),
									onChange: (event) => {
										setQuery(event.target.value);
										if (!event.target.value) show();
									}
								}), result && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SearchResults, {
									result: result.value,
									query: result.query,
									onClose: () => {
										show();
									}
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "sm",
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { name: "question" }),
								"aria-label": t("glossary"),
								title: t("glossary"),
								"aria-haspopup": "dialog",
								onClick: () => setGlossary(true)
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "sm",
								icon: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, {
									name: "session",
									size: 14
								}),
								disabled: !masterId,
								onClick: () => {
									if (masterId) openSession(masterId).catch((failure) => notify(errorText(failure)));
								},
								children: t("openMaster")
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Glossary, {
						open: glossary,
						onClose: () => setGlossary(false)
					})
				]
			});
		}
		function Pages({ route, openTab, deploymentForm }) {
			const { t } = usePanel();
			const { state, error, reload } = usePanelData();
			(0, react.useEffect)(() => {
				document.getElementById(`dt-tab-${route.page}`)?.scrollIntoView?.({
					block: "nearest",
					inline: "nearest"
				});
			}, [route.page]);
			const waiting = error ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "dt-error",
				role: "alert",
				children: error.message
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
				className: "dt-hint",
				children: t("loading")
			});
			const page = (() => {
				switch (route.page) {
					case "overview": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(OverviewPage, {});
					case "source": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SourceStatus, {});
					case "trigger": return route.id !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ThreadPage, {
						id: route.id,
						target: route.query?.trigger
					}, route.id) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TriggerStatus, { filter: route.query?.filter ?? "subscribed" });
					case "eval": return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(EvalStatus, {
						filter: route.query?.filter ?? "work",
						window: route.query?.window,
						paused: !!state?.paused
					});
					case "execution": return route.id !== void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TicketPage, { id: route.id }, route.id) : state ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ExecutionStatus, {
						filter: route.query?.filter ?? "open",
						state,
						reload
					}) : waiting;
					case "settings": return state ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingsPage, {
						group: route.query.group,
						query: route.query,
						state,
						deploymentForm
					}, state.masterId) : waiting;
				}
			})();
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "dt-page",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "dt-column",
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(Header, { masterId: state?.masterId }),
						error && state && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: "dt-error",
							role: "status",
							children: error.message
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SegmentedTabs, {
							className: "dt-tabs",
							label: t("pagesLabel"),
							value: route.page,
							onChange: openTab,
							items: TABS.map((value) => ({
								value,
								label: t(`tab.${value}`),
								id: `dt-tab-${value}`,
								panelId: "dt-page"
							}))
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("main", {
							id: "dt-page",
							role: "tabpanel",
							"aria-labelledby": `dt-tab-${route.page}`,
							className: "dt-main",
							children: page
						})
					]
				})
			});
		}
		/** Root panel component managing route history and shared panel state. */
		function App({ t, openSession, deploymentForm }) {
			const [location, setLocation] = (0, react.useState)(initialLocation);
			(0, react.useEffect)(() => {
				remember(location);
			}, [location]);
			const move = (0, react.useCallback)((next) => setLocation((current) => ({
				...next(current),
				group: lastSettingsGroup(current)
			})), []);
			/** Navigates to `route`; `replace` swaps the current entry (filters, paging) instead of pushing a back step. */
			const navigate = (0, react.useCallback)((route, replace = false) => move((current) => ({
				route,
				stack: replace ? current.stack : [...current.stack, current.route].slice(-20)
			})), [move]);
			const back = (0, react.useCallback)(() => move((current) => ({
				route: current.stack.at(-1) ?? HOME,
				stack: current.stack.slice(0, -1)
			})), [move]);
			const openTab = (0, react.useCallback)((tab) => move((current) => ({
				stack: [],
				route: tab === "settings" ? settingsRoute(lastSettingsGroup(current)) : {
					page: tab,
					id: void 0
				}
			})), [move]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PanelProvider, {
				t,
				openSession,
				navigate,
				back,
				backLabel: routeLabel(t, location.stack.at(-1) ?? HOME),
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Pages, {
					route: location.route,
					openTab,
					deploymentForm
				})
			});
		}
		//#endregion
		//#region src/client/index.tsx
		/** Browser plugin entry point registering the sidebar icon, main management panel, and Plugin Manager config view. */
		const NS = "dshSuperagent";
		const PANEL_ID = "dsh-superagent";
		const ENTRY = "dsh-superagent";
		function HammerIcon({ size }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: 1.8,
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": true,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6 3.5h9l3.5 1.75v2.5L15 9.5H6a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10 9.5v10.25a1.75 1.75 0 0 0 3.5 0V9.5" }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M10 15.5h3.5" })
				]
			});
		}
		/** Mounted panel wrapper; cancels any pending Session navigation when a new one starts or the panel unmounts. */
		function Mounted({ ctx, t }) {
			const pending = (0, react.useRef)(void 0);
			(0, react.useEffect)(() => () => {
				pending.current?.abort();
			}, []);
			const openSession = (0, react.useCallback)(async (id) => {
				pending.current?.abort();
				const request = new AbortController();
				pending.current = request;
				try {
					await openKnownSession(ctx.sessions, id, (target) => {
						ctx.uiWorkspace.openSession(target);
					}, request.signal);
				} catch (error) {
					if (error instanceof SessionNavigationError) throw new Error(t(error.code === "not-ready" ? "sessionListNotReady" : "sessionNotListed"));
					throw error;
				}
			}, [ctx, t]);
			const form = usePageForm(ctx.get("configForms")?.get(ENTRY));
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(App, {
				t,
				openSession,
				deploymentForm: form
			});
		}
		const inject = [
			"slots",
			"locale",
			"sessions",
			"uiWorkspace"
		];
		/** Registers the panel, sidebar icon, and Plugin Manager config view; `configForms` is optional (without it, machine settings are read-only). */
		function apply(ctx) {
			ctx.effect(() => ctx.locale.register(NS, {
				zh,
				en
			}), "dsh-superagent: dictionaries");
			const t = ctx.locale.bind(NS);
			ctx.slots.inject("main", () => ctx.slots.register({
				name: "main",
				key: PANEL_ID,
				locale: NS,
				inject: () => ({})
			}, (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Mounted, {
				ctx,
				t: props.t
			})));
			ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
				name: "sidebar.panellist",
				id: PANEL_ID,
				order: 10,
				label: () => t("panel"),
				locale: NS
			}, HammerIcon));
			ctx.slots.inject("plugins.row.config", () => ctx.slots.register({
				name: "plugins.row.config",
				key: `${ENTRY}#${ENTRY}`,
				locale: NS
			}, (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PluginConfig, {
				t: props.t,
				view: props.view,
				form: props.form
			})));
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});
