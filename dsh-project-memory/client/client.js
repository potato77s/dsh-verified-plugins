window.__ModuleLoader__.load({
	id: "@dsh-verified/dsh-project-memory",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		// \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
				key = keys[i];
				if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		let react = require("react");
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		_deepseek_ai_dsh_client_ui_primitives = __toESM(_deepseek_ai_dsh_client_ui_primitives, 1);
		let react_jsx_runtime = require("react/jsx-runtime");
		// src/client/icons.ts
		/**
		* Hosticon compat layer（dsh 0.1.5 ↔ 0.1.7+）。
		*
		* namingContractchangedOnce：
		*   - dsh 0.1.5（contains 0.1.5-rc.x）：size written in name，such as `IconFolderOpenOutline16`；
		*   - dsh 0.1.7+：remove size suffix、changeforfont weight suffix，such as `IconFolderOpenOutlineRegular` /
		*     `IconFolderOpenOutlineMedium`，sizechangeby `size` prop pass in。
		* ui-primitives is web shell Offreeze seed Module（notPluginRow），PluginNonemethodfixedit，
		* sameartifactwillgetHostthatoneversionOfExport；directlybycertainoneversionOfnamecharsolvebuildwillinotheroneversionupgetto
		* `undefined`，React rendertimethrow "Element type is invalid" put panelwholeitemshitcrash。
		*
		* thereforethisInbyoldnameExportsamenameComponent，RuntimeinTwonamecharIntakeexistsOfthatitems，andputoldnameInOf
		* sizeasDefault `size`（twoversionOfchartmarkallaccept `size` prop，0.1.5 OfDefaultValuepositiveisoldnameaftersuffix）。
		* twoversionallnonethatnamechartimeDowngradeforemptyComponentandalert，andnotletpanelcrashcollapse。
		*/
		const table = _deepseek_ai_dsh_client_ui_primitives;
		function resolveIcon(names) {
			for (const name of names) {
				const candidate = table[name];
				if (typeof candidate === "function" || typeof candidate === "object" && candidate !== null) return candidate;
			}
			return null;
		}
		function icon(legacyName, currentName, defaultSize) {
			const impl = resolveIcon([legacyName, currentName]);
			if (impl === null) {
				console.warn(`[dsh-project-memory] host ui-primitives exports neither ${legacyName} nor ${currentName}; that icon renders nothing`);
				return function MissingIcon() {
					return null;
				};
			}
			function CompatIcon({ size = defaultSize, ...rest }) {
				return (0, react.createElement)(impl, {
					size,
					...rest
				});
			}
			CompatIcon.displayName = legacyName;
			return CompatIcon;
		}
		const IconChevronDownOutline14 = icon("IconChevronDownOutline14", "IconChevronDownOutlineRegular", 14);
		const IconChevronUpOutline14 = icon("IconChevronUpOutline14", "IconChevronUpOutlineRegular", 14);
		const IconQuestionOutline14 = icon("IconQuestionOutline14", "IconQuestionOutlineRegular", 14);
		const IconCloseOutline16 = icon("IconCloseOutline16", "IconCloseOutlineRegular", 16);
		const IconFolderOpenOutline16 = icon("IconFolderOpenOutline16", "IconFolderOpenOutlineRegular", 16);
		const IconCheckOutline16 = icon("IconCheckOutline16", "IconCheckOutlineRegular", 16);
		const IconPlayOutline16 = icon("IconPlayOutline16", "IconPlayOutlineRegular", 16);
		const IconChecklistOutline16 = icon("IconChecklistOutline14", "IconChecklistOutlineRegular", 14);
		const IconLightOutline16 = icon("IconLightOutline16", "IconLightOutlineRegular", 16);
		const IconGlobeOutline16 = icon("IconGlobeOutline14", "IconGlobeOutlineRegular", 14);
		// src/client/locales.ts
		/**
		* Locale dictionaries for Task Panel
		* English-only (verified fork: Chinese locale removed)
		*/
		const en = {
			"panel.title": "Task Flow",
			"panel.active": "Active",
			"panel.total": "Total",
			"panel.minimize": "Collapse to mini bar",
			"panel.close": "Close panel (hidden; /task reopens)",
			"panel.refresh": "Sync latest tasks",
			"panel.style": "Panel style",
			"style.native": "Native",
			"style.glass": "Glass",
			"style.brutal": "Brutal",
			"style.mono": "Mono",
			"panel.syncing": "Syncing…",
			"panel.loadMore": "Load more",
			"panel.sync-failed": "Sync failed",
			"panel.hints-on": "Show hints",
			"panel.hints-off": "Hide hints",
			"drag.cancel": "Cancel drag",
			"panel.empty": "No Tasks",
			"panel.empty-desc": "Tasks are created automatically when the model maintains a todo list",
			"panel.no-session": "No session yet",
			"panel.no-channel": "Data channel unavailable (missing client service)",
			"panel.degraded": "Plugin degraded — missing client service(s): {names}",
			"panel.retry": "Click to retry",
			"task.running": "Executing…",
			"task.failed": "Failed",
			"task.executed": "Executed",
			"task.list-label": "Tasks {count}{archived} · Synced to task panel",
			"task.archived-suffix": " (archived {count})",
			"task.progress": "Progress",
			"task.steps": "Steps",
			"task.files": "Files",
			"task.current": "Current",
			"task.title-edit": "Double-click to rename",
			"task.switch": "Switch to this task",
			"task.unbind": "Unbind current task",
			"task.archive": "Archive",
			"task.drag": "Drag to move",
			"step.completed": "Completed",
			"step.in-progress": "In Progress",
			"step.pending": "Pending",
			"step.edit-hint": "Double-click to edit; click the icon to cycle status",
			"file.copy": "Copy path",
			"file.copied": "Path copied",
			"minibar.current": "Current task",
			"minibar.click-expand": "Click to expand & sync",
			"minibar.tasks": "tasks",
			"minibar.no-task": "No tasks · click to view",
			"view.cycle": "Switch view: tasks / project memory / global memory",
			"view.task": "Tasks",
			"view.project": "Project Memory",
			"view.global": "Global Memory",
			"mem.scope.task": "Task drafts",
			"mem.scope.project": "Project memory",
			"mem.scope.global": "Global memory",
			"mem.empty": "No memory entries yet (created by reflection or save_lesson)",
			"mem.confirm": "Approve",
			"mem.promote": "Promote",
			"mem.demote": "Demote",
			"mem.archive": "Archive",
			"mem.restore": "Restore",
			"mem.delete": "Delete",
			"mem.draft": "draft",
			"mem.archived": "archived",
			"mem.loading": "Loading…",
			"mem.loadingMore": "Loading…",
			"mem.loadMore": "Load more",
			"mem.progress": "Showing {loaded} of {total}",
			"mem.allLoaded": "All {total} loaded",
			"mem.retry": "Retry",
			"mem.error": "Sync failed",
			"mem.kind.lesson": "lesson",
			"mem.kind.decision": "decision",
			"mem.kind.procedure": "procedure",
			"mem.kind.experience": "experience",
			"mem.needs-bound": "Bind a task to demote",
			"mem.new": "New",
			"mem.save": "Save",
			"mem.cancel": "Cancel",
			"mem.f.title": "Title (pattern / topic / procedure name)",
			"mem.f.kind": "Kind",
			"mem.f.body": "Fix / reason / solution",
			"mem.f.steps": "Steps (one per line)",
			"mem.f.trigger": "As Skill: trigger keywords (comma separated)",
			"mem.saved": "Saved",
			"mem.edit": "Edit",
			"mem.section-label": "Task memory",
			"slash.group": "Workflow",
			"slash.tasks-desc": "Task list: progress, involved files, current session binding",
			"slash.project-desc": "Project memory: this project's lessons / decisions / procedures",
			"slash.global-desc": "Global memory: experience entries shared across projects",
			"settings.title": "Common settings",
			"settings.subtitle": "Saved changes apply immediately, except the startup full index; the rest stays in the profile's cordis.patch.yml.",
			"settings.unsaved": "Unsaved",
			"settings.autoIndexOnFirstUse.title": "Full index on startup",
			"settings.autoIndexOnFirstUse.hint": "Scan the current working directory after the plugin loads; takes effect from the next start.",
			"settings.watchInterval.title": "Refresh interval",
			"settings.watchInterval.hint": "How often the index refreshes in the background, in seconds. Slower during a turn, up to two minutes when idle.",
			"settings.llmQueryExpansion.title": "Expand queries",
			"settings.llmQueryExpansion.hint": "Ask the model for a few query variants before search: better recall, spends tokens.",
			"settings.unit.seconds": "s",
			"settings.form.unavailable": "Settings unavailable: the host serves no configuration namespace for this plugin.",
			"settings.form.readOnly": "This deployment is read-only; changes cannot be saved.",
			"settings.form.saveFailed": "The host rejected this save; check the values.",
			"settings.form.save": "Save",
			"settings.form.saving": "Saving…",
			"title": "Re-render Task Panel"
		};
		function createTranslate(dict) {
			return (key, params) => {
				let text = dict[key] ?? key;
				if (params) for (const [k, v] of Object.entries(params)) text = text.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
				return text;
			};
		}
		// src/client/i18n.ts
		/**
		* Client-side translation function entry point.
		*
		* English-only (verified fork: Chinese locale removed).
		* The locale service is no longer consulted — we always return the English translator.
		* This avoids any dependency on the host's locale service and guarantees consistent English output.
		*
		* @module dsh-project-memory/client/i18n
		*/
		/**
		* Returns the English translator function.
		* @param ctx - client context (kept for API compatibility; not used)
		* @returns English translation function
		*/
		function translatorFor(ctx) {
			return createTranslate(en);
		}
		// src/client/services.ts
		/**
		* Client Servicesoft probe —— top level `inject` is「whole half silently disappears」Ofswitch，thisInputitDowngradebecomeRuntimeprobe。
		*
		* cordis Oftop level `inject` is**assembly-time gate**：onlyneeddeclareOfoneitemincurrentclientassemblyInnot canuse，
		* itrootthisnot willcall `apply()`。This isPlugincan encounterOfmostbadFailform —— nonepanel、none `/` Group、
		* alsononeanyerror（0.1.7 Sessionformat change、0.2.0 assemblydiffdifferentallstep onpassthisItems）。
		*
		* placewiththisPluginOf client halfedgeputRequiredServicefullpartwhen**softDependency**：
		*   - top level `inject` keepempty → `apply()` onefixbycall，PluginonefixMount；
		*   - eachServiceuse `ctx.get(name)` presentfieldread（cordis Init**not needneed inject**），readnot reachthenDowngrade；
		*   - missingwhatby {@link missingServices} sayclear：panelupdisplay、logInalert，andnotsilentinfolose。
		*
		* otheroneItemsAnd `inject` same originOfpit：**attrpropertypath（`ctx.remote.commands`）alsois inject gateOf**。
		* itemnamingspacein cordis Inis**independentRegisterOfflatService**（namecharthencall `remote.commands`，by gateway Of
		* `RemoteNamespaceService` inembedset fiber In provide），readitonly `ctx.get('remote.commands')`
		* thisItemspathnot needneed inject；`ctx.remote.commands` willgo ctx Proxy，report
		* `cannot get property "remote.commands" without inject` —— thus"Hostclearclearhave，Pluginbutsaymissing"。
		* See {@link service}：wholenamepriority，attrpropertypathonlyworkoldHostreturnreturn。
		*/
		/**
		* RequiredService。with `.` Ofnamechar（`remote.commands`）is cordis In**independentRegisterOfflatServicename**，
		* not"parentServiceupOfattrproperty"——onlyisoldHostcancanputithanginServicepairimageup，`service()` onlykeepdoneattrpropertyreturnreturn。
		* orderimmediatelyalerttextcaseInOforder，from"noneitthenno Boundedsurface"to"noneitonlyisfewitemsDatachannel"。
		*/
		const REQUIRED_SERVICES = [
			"slots",
			"sessions",
			"remote",
			"remote.commands",
			"locale"
		];
		/**
		* readoneService（OritOfattrpropertypath），**forevernot Throw**。
		*
		* readmethodhavetwoItems，ordercannotreverse：
		*  1. **wholenamepriority**：`ctx.get('remote.commands')`。cordis InitemnamingspacethenisindependentRegisterOfflatService，
		*     thisItemspathnot viapass inject gate —— itis"nonetop level inject OfPlugin"read `remote.commands` Of**unique**canRowpath。
		*  2. **attrpropertypathreturnreturn**：`ctx.get('remote').commands`。oldHost / TestreplacebodyputitemnamingspacehanginparentServicepairimageuptimegothisItems。
		*
		* `ctx.get()` is cordis officialsideOf"None inject Read"entry；oldHostnoneittimeFallback to `ctx[name]` —— butthatItemspath
		* alreadywillcause"none inject alsononeimplement"**throw error**（andnotReturn undefined），also**readnot reachflatitemnamingspace**，
		* placewithmustwholesegmentconnecthold：softDependencyOffullpartmeaningtheniscannotletitwithcrashcallside，readnot reachthenhand overgivecallsideby undefined Handle。
		* @param ctx - client upcontext（Hostno giveupcontexttimeReturn undefined）。
		* @param path - Servicename，Or `Servicename.attrproperty.attrproperty`。
		* @returns ServiceValue；missing/not canreadtimefor undefined。
		*/
		function service(ctx, path) {
			const whole = readService(ctx, path);
			if (whole !== void 0) return whole;
			const [head, ...rest] = path.split(".");
			if (rest.length === 0) return whole;
			let value = readService(ctx, head);
			for (const key of rest) {
				if (value === null || value === void 0) return void 0;
				try {
					value = value[key];
				} catch {
					return;
				}
			}
			return value;
		}
		/**
		* readonelayerServiceimplement：first `ctx.get(name)`，againFallback toattrpropertyvisitask。
		* @param ctx - client upcontext。
		* @param name - Servicename（Does not containpath）。
		* @returns ServiceValue，Or undefined。
		*/
		function readService(ctx, name) {
			if (ctx === null || ctx === void 0) return void 0;
			try {
				const get = ctx.get;
				if (typeof get === "function") {
					const found = get.call(ctx, name);
					if (found !== void 0) return found;
				}
			} catch {}
			try {
				return ctx[name];
			} catch {
				return;
			}
		}
		/**
		* currentassemblyInreadnot reachOfRequiredService。
		* @param ctx - client upcontext。
		* @param names - waitCheckOfServicepath，Default {@link REQUIRED_SERVICES}。
		* @returns missingOfServicepath；fullallintimefor `[]`。
		*/
		function missingServices(ctx, names = REQUIRED_SERVICES) {
			return names.filter((name) => service(ctx, name) === void 0);
		}
		/**
		* DowngradeCheckOfwidelimitphase（mssecond）。assemblyisAsyncOf：`apply()` timecertainitemsServicestillno topos**not calculatemissing**
		* （itcancanfewhundredmssecondafteronly provide），placewithonlyinpassdonewidelimitphasestillthenreadnot reachtimeonlyalert。
		*/
		const DEGRADED_GRACE_MS = 3e3;
		/**
		* delayafterExecuteOnce（Host ctx have `setTimeout` thenuseitOf，canwith fiber onestartrecycle）。
		* @param ctx - client upcontext。
		* @param delay - mssecond。
		* @param fn - Callback。
		*/
		function later(ctx, delay, fn) {
			try {
				if (typeof ctx?.setTimeout === "function") {
					ctx.setTimeout(fn, delay);
					return;
				}
				const handle = globalThis.setTimeout(fn, delay);
				if (handle !== null && typeof handle === "object" && typeof handle.unref === "function") handle.unref();
			} catch {}
		}
		// src/client/commands.ts
		/**
		* clientCommandcall layer：all `remote.commands.execute` only go thisIn。
		*
		* three things must be centralized in one place，Otherwiseeachcallpoints all leak separatelyoneitem：
		*  - Timeout/Cancel（Host RPC not Returntimecannotput panelpermanentLockdead）；
		*  - envelopeParse（Host `{ok:false,error}` And `{ok:true,value}` istwokindshape）；
		*  - Errorreturnone（callpointonlycloseheart ok/text/error，not repeat guess）。
		*/
		function errorText(value) {
			if (typeof value === "string") return value;
			if (value && typeof value === "object") {
				const record = value;
				if (typeof record.message === "string" && record.message) return record.message;
				if (typeof record.code === "string" && record.code) return record.code;
			}
			return "";
		}
		/**
		* ExecuteoneItems `/tasks` Command。
		* @param ctx client upcontext（Serviceonerulesoft probe）
		* @param sessionId currentSession；foremptyTableshownonecanuseDatachannel
		* @param line completewholeCommandRow（with `/tasks` openhead）
		* @param timeoutMs Timeout；topoint abort，callsidegetcanRetryOfErrorstate
		*/
		async function invokeCommand(ctx, sessionId, line, timeoutMs = 15e3) {
			const commands = service(ctx, "remote.commands");
			if (!sessionId || !commands || typeof commands.execute !== "function") return {
				ok: false,
				text: "",
				error: "no-channel"
			};
			const controller = typeof AbortController === "function" ? new AbortController() : null;
			const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
			try {
				const response = await commands.execute(sessionId, line, [], controller?.signal);
				const envelope = response && typeof response === "object" ? response : null;
				if (envelope && envelope.ok === false) return {
					ok: false,
					text: "",
					error: errorText(envelope.error) || "command rejected"
				};
				const execution = envelope && "value" in envelope ? envelope.value : envelope;
				if (execution === void 0 || execution === null) return {
					ok: false,
					text: "",
					error: "unknown or malformed command"
				};
				const result = execution.result ?? execution;
				if (result?.kind === "error") return {
					ok: false,
					text: "",
					error: String(result.text ?? "command error")
				};
				return {
					ok: true,
					text: typeof result?.text === "string" ? result.text : ""
				};
			} catch (err) {
				return {
					ok: false,
					text: "",
					error: controller?.signal.aborted === true ? "command timed out" : String(err?.message ?? err)
				};
			} finally {
				if (timer !== null) clearTimeout(timer);
			}
		}
		// src/client/task-scope.js
		/**
		* crossTagpageTaskBroadcastOf**project scope**judge（pure function，None React / None BroadcastChannel Dependency）。
		*
		* why need it：SyncchannelnameisfixedOf（samebrowsedevicesame originOfall dsh pagesurfacesharedone
		* `dsh-pm-tasks-data`），andinfoinfobodyonlywithTasknumberGroup。noneworkusedomainjudgetime，in A itemitempointonedownRefresh，
		* B itemitemOfTagpagepanelthenwillbystickup A OfTaskColumnTable——itselfkeepkeepwearing B Of `boundTaskId`，
		* thusTablepresentfor"binddo notnamediscarddone"。channelnamecannotbyitemitemsplit：project rootisDatatoreachafteronlyknowOf，
		* and `new BroadcastChannel` inModuleLoadphasethenneedfixname。
		*
		* criteriadeliberate**strict**：infoinfoInnoneroot、Orthispagestillno surefixroot，allnot accept。
		*  - Noneroot：oldHost/old bundle Ofpayload，rathercannot Syncneitherguess；
		*  - thispageunknownroot：itselfthatOnce `/tasks` willdecidereturnattr，not firstborrowotherpersonOfData（avoidshorttempdisplayerroritemitem）。
		* twosideallalreadyknowandmutualwaittimeonlyaccept——thispositiveis"sameitemitemOfTwoTagpage"。
		*
		* @param {string|null|undefined} localRoot - thispagecurrentDataOfproject root（notSyncpassfor null）
		* @param {unknown} incomingRoot - BroadcastinfoinfoInOfproject root
		* @returns {boolean} true = thisItemsBroadcastbelong tosameoneitemitem，canwithsetuse
		*/
		function broadcastAppliesTo(localRoot, incomingRoot) {
			if (typeof incomingRoot !== "string" || incomingRoot === "") return false;
			if (typeof localRoot !== "string" || localRoot === "") return false;
			return rootKey(localRoot) === rootKey(incomingRoot);
		}
		/** Windows/macOS OfFilessystemlargesmallwritenot sensitive；Linux upcannotputTwoonlydifflargesmallwriteOfrootwhenbecomeone。 */
		function caseInsensitiveFs() {
			const platform = typeof navigator !== "undefined" ? String(navigator.platform || "") : "";
			if (/win/i.test(platform) || /mac/i.test(platform)) return true;
			const ua = typeof navigator !== "undefined" ? String(navigator.userAgent || "") : "";
			return /Windows|Macintosh/i.test(ua);
		}
		/** rootOfspecKey：statisticsonedivideseparatesymbol、godropendtaildivideseparatesymbol；largesmallwritenot sensitiveplatformagainfoldlargesmallwrite。 */
		function rootKey(root) {
			let key = String(root).replace(/\\/g, "/");
			if (key.length > 1) key = key.replace(/\/+$/, "");
			return caseInsensitiveFs() ? key.toLowerCase() : key;
		}
		/**
		* from `/tasks` payloadIntakeproject root（oldHostnonethatKey）。
		* @param {unknown} value - `payload.root`
		* @returns {string|null} nonemptyCharsstringonlycalculateroot
		*/
		function payloadRoot(value) {
			return typeof value === "string" && value !== "" ? value : null;
		}
		// src/client/task-data-store.ts
		/**
		* Task Data Store — only manageServiceendSyncOfData（tasks、boundTaskId、archivedCount）
		* - SingletowardDataflow：CommandExecuteresult → setTasks → BroadcastgiveotherTagpage
		* - None UI State，None localStorage，pureMemory + BroadcastChannel Sync
		*/
		function parseTaskPayloadText(text) {
			if (!text) return null;
			let jsonBlock = null;
			const fenced = text.match(/```(?:json)?\s*\n([\s\S]*?)\n```/);
			if (fenced) jsonBlock = fenced[1];
			else {
				const lastBrace = text.lastIndexOf("{");
				if (lastBrace !== -1) jsonBlock = text.slice(lastBrace);
			}
			if (!jsonBlock) return null;
			try {
				const data = JSON.parse(jsonBlock);
				if (!Array.isArray(data.tasks)) return null;
				return {
					tasks: data.tasks,
					boundId: data.boundId ?? null,
					archived: data.archived ?? 0,
					root: payloadRoot(data.root)
				};
			} catch {
				return null;
			}
		}
		const SYNC_CHANNEL = typeof window !== "undefined" && typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("dsh-pm-tasks-data") : null;
		let dataState = {
			tasks: [],
			boundTaskId: null,
			archivedCount: 0,
			root: null,
			sessionId: null,
			lastSyncAt: 0,
			lastUpdate: 0
		};
		const dataListeners = /* @__PURE__ */ new Set();
		function setDataState(next) {
			const patch = typeof next === "function" ? next(dataState) : next;
			dataState = {
				tasks: Array.isArray(patch?.tasks) ? patch.tasks : [],
				boundTaskId: patch?.boundTaskId ?? null,
				archivedCount: typeof patch?.archivedCount === "number" ? patch.archivedCount : 0,
				root: payloadRoot(patch?.root),
				sessionId: typeof patch?.sessionId === "string" && patch.sessionId ? patch.sessionId : null,
				lastSyncAt: typeof patch?.lastSyncAt === "number" ? patch.lastSyncAt : 0,
				lastUpdate: typeof patch?.lastUpdate === "number" ? patch.lastUpdate : 0
			};
			for (const listener of dataListeners) listener();
		}
		function broadcastDataUpdate(tasks, archivedCount, root, boundTaskId, sessionId, sentAt) {
			if (!SYNC_CHANNEL) return;
			SYNC_CHANNEL.postMessage({
				type: "PROJECT_TASKS_UPDATED",
				payload: {
					tasks: Array.isArray(tasks) ? tasks : [],
					archivedCount,
					root,
					boundTaskId,
					sessionId,
					sentAt
				}
			});
		}
		if (SYNC_CHANNEL) SYNC_CHANNEL.onmessage = (event) => {
			const msg = event.data;
			if (msg?.type !== "PROJECT_TASKS_UPDATED" || !msg.payload) return;
			const { tasks, archivedCount, root, boundTaskId, sessionId, sentAt } = msg.payload;
			if (!broadcastAppliesTo(dataState.root, root)) return;
			if (typeof sentAt === "number" && sentAt < dataState.lastSyncAt) return;
			setDataState((prev) => ({
				...prev,
				tasks: Array.isArray(tasks) ? tasks : [],
				archivedCount: typeof archivedCount === "number" ? archivedCount : prev.archivedCount,
				...sessionId && prev.sessionId && sessionId === prev.sessionId ? { boundTaskId: typeof boundTaskId === "string" ? boundTaskId : null } : {},
				lastSyncAt: typeof sentAt === "number" ? sentAt : prev.lastSyncAt,
				lastUpdate: Date.now()
			}));
		};
		const taskDataStore = {
			subscribe(listener) {
				dataListeners.add(listener);
				return () => {
					dataListeners.delete(listener);
				};
			},
			getSnapshot() {
				return dataState;
			},
			actions: {
				setTasks(payload) {
					const nextTasks = payload.tasks || [];
					const nextArchived = payload.archivedCount ?? 0;
					const nextRoot = payloadRoot(payload.root);
					const nextSession = payload.sessionId === void 0 ? dataState.sessionId : typeof payload.sessionId === "string" && payload.sessionId ? payload.sessionId : null;
					const sentAt = Date.now();
					setDataState({
						tasks: nextTasks,
						boundTaskId: payload.boundTaskId ?? null,
						archivedCount: nextArchived,
						root: nextRoot,
						sessionId: nextSession,
						lastSyncAt: sentAt,
						lastUpdate: sentAt
					});
					broadcastDataUpdate(nextTasks, nextArchived, nextRoot, payload.boundTaskId ?? null, nextSession, sentAt);
				},
				reset() {
					setDataState({
						tasks: [],
						boundTaskId: null,
						archivedCount: 0,
						root: null,
						sessionId: null,
						lastSyncAt: 0,
						lastUpdate: 0
					});
				}
			}
		};
		function useTaskData() {
			return (0, react.useSyncExternalStore)(taskDataStore.subscribe, taskDataStore.getSnapshot, taskDataStore.getSnapshot);
		}
		function useTaskDataActions() {
			return taskDataStore.actions;
		}
		// src/client/task-ui-store.ts
		/**
		* Task UI Store — only local UI State（closed、minimized、position、expandedTaskIds、theme、showHints）
		* - persist to localStorage（key: dsh-pm-task-panel-ui）
		* - no crossTagpageSync（eachTagpageindependent）
		* - start/Refreshforce closed: true，panelDefaultnot display
		*/
		const STORAGE_KEY = "dsh-pm-task-panel-ui";
		/**
		* panelOfthreeViewpage。**SingleonefactSource**：panelOfcutpagebybuttonAnd `/` menuSingleOfthreeRowallreadit。
		* twoedgeeach copyonecopyinevitable drift —— Measuredthenisthissample：menuSingleRowgoExecuteHostCommand"openmemorypage"，andpanelOf view
		* isComponentinnerpart state，whoalsoenoughnot wearingit，thuspointhitnoneanycanSeeeffectresult。
		*/
		const PANEL_VIEWS = [
			"task",
			"project",
			"global"
		];
		/** putarbitraryValuereceivecollectbecomeonecombinemethodViewpage（dirty localStorage / externalpartpass inall mustpassthisclose）。 */
		function normalizeView(value) {
			return PANEL_VIEWS.includes(value) ? value : "task";
		}
		function defaultPosition() {
			if (typeof window !== "undefined") return {
				x: Math.max(16, window.innerWidth - 408),
				y: 72
			};
			return {
				x: 0,
				y: 0
			};
		}
		/** positionmustkeepinviewportinner：replacesmallscreen/pull outdropexternalconnectscreenafter，persistOfsitmarkcancanalreadyvialooknot See。 */
		function clampPosition(value) {
			if (typeof window === "undefined") return defaultPosition();
			const pos = value;
			const x = Number(pos?.x);
			const y = Number(pos?.y);
			if (!Number.isFinite(x) || !Number.isFinite(y)) return defaultPosition();
			return {
				x: Math.max(8, Math.min(x, window.innerWidth - 80)),
				y: Math.max(8, Math.min(y, window.innerHeight - 40))
			};
		}
		/**
		* starttimeOfinitialbeginState：
		* - closed constfor true（not Read localStorage Of closed），Refreshafterpanelhide；
		* - remaining（expanditem/position/mainproblem）canRestoreuptimesSessionpreference，minimized DefaultfoldbecomeminiItems。
		*/
		function getDefaultUIState() {
			if (typeof window !== "undefined") try {
				const saved = localStorage.getItem(STORAGE_KEY);
				if (saved) {
					const parsed = JSON.parse(saved);
					return {
						expandedTaskIds: Array.isArray(parsed.expandedTaskIds) ? parsed.expandedTaskIds : [],
						panelPosition: clampPosition(parsed.panelPosition),
						minimized: parsed.minimized !== false,
						closed: true,
						theme: typeof parsed.theme === "string" ? parsed.theme : "native",
						showHints: parsed.showHints !== false,
						view: normalizeView(parsed.view)
					};
				}
			} catch {}
			return {
				expandedTaskIds: [],
				panelPosition: defaultPosition(),
				minimized: true,
				closed: true,
				theme: "native",
				showHints: true,
				view: "task"
			};
		}
		function persistUI(state) {
			if (typeof window === "undefined") return;
			try {
				localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
			} catch {}
		}
		let uiState = getDefaultUIState();
		const uiListeners = /* @__PURE__ */ new Set();
		function setUIState(next) {
			uiState = next;
			persistUI(next);
			for (const listener of uiListeners) listener();
		}
		const taskUIStore = {
			subscribe(listener) {
				uiListeners.add(listener);
				return () => {
					uiListeners.delete(listener);
				};
			},
			getSnapshot() {
				return uiState;
			},
			actions: {
				toggleTaskExpanded(taskId) {
					const prev = uiState;
					const ids = prev.expandedTaskIds.includes(taskId) ? prev.expandedTaskIds.filter((id) => id !== taskId) : [...prev.expandedTaskIds, taskId];
					setUIState({
						...prev,
						expandedTaskIds: ids
					});
				},
				expandAll(taskIds) {
					setUIState({
						...uiState,
						expandedTaskIds: taskIds
					});
				},
				setPanelPosition(pos) {
					setUIState({
						...uiState,
						panelPosition: clampPosition(pos)
					});
				},
				open() {
					setUIState({
						...uiState,
						minimized: false,
						closed: false
					});
				},
				/**
				* cutpagebutnot moveopencombineState（panelInthatitemsloopbybuttonuse）。
				* illegalValueoneruleignore —— thisentrywillbymenuSingleRowAnddirty localStorage touchto，silentreturnonecomparethrow errorcombineadapt。
				*/
				setView(view) {
					if (!PANEL_VIEWS.includes(view)) return;
					if (uiState.view === view) return;
					setUIState({
						...uiState,
						view
					});
				},
				/**
				* Openpanelandcuttopointfixpage —— `/` menuSinglethatthreeRowOf**fullpart**Action。
				*
				* pureclient：not againbypass `remote.commands.execute('/tasks insight list …')` onecircle。thatItemspath
				* onlyinpairwordsInkeepdownoneCommandnode，andclientrenderCommandnodeOfisby**Commandname**dividesendOf
				* `TaskCommandNode`（`name === 'tasks'`），ittakeTaskParsedevicegosolvememorypayload，ParsemustthenFail
				* —— thuspointmenuSingle"openmemorypage"whatallnot will sendgenerate。
				* @param view - itemmarkViewpage；illegalValuedirectlyignore（not Openpanel，avoid"pointdoneno reverseshouldstillbouncewindow"）。
				*/
				openView(view) {
					if (!PANEL_VIEWS.includes(view)) return;
					setUIState({
						...uiState,
						view,
						minimized: false,
						closed: false
					});
				},
				minimize() {
					setUIState({
						...uiState,
						minimized: true,
						closed: false
					});
				},
				close() {
					setUIState({
						...uiState,
						minimized: true,
						closed: true
					});
				},
				setTheme(theme) {
					setUIState({
						...uiState,
						theme
					});
				},
				toggleHints() {
					setUIState({
						...uiState,
						showHints: !uiState.showHints
					});
				},
				setShowHints(showHints) {
					setUIState({
						...uiState,
						showHints
					});
				},
				reset() {
					setUIState(getDefaultUIState());
				}
			}
		};
		function useTaskUI() {
			return (0, react.useSyncExternalStore)(taskUIStore.subscribe, taskUIStore.getSnapshot, taskUIStore.getSnapshot);
		}
		function useTaskUIActions() {
			return taskUIStore.actions;
		}
		// src/client/kind-label.js
		/**
		* memory kind Ofdisplay name（pure function、zeroDependency，panel cardAndmemoryViewshared）。
		*
		* whySingleuniqueoneModule：same「kind → dictionary key」Maporiginallyintwo places each copyonecopy
		* （TaskComponents.tsx Of insightKindLabel、MemoryView.tsx Of kindText，percharmutualsame）。
		* newincrease kind timeleakchangeoneplace，TwoboundarysurfacethenwillpairsameItemsmemorydisplayDifferentOfTag；anddictionary key thisbody
		* is locales.ts Ofonewaitcitizen（`mem.kind.*` zh-entwocopy），Mapnot thatscatterfallinComponentIn。
		*
		* semantic（deliberatefixdead，edgeaffinity inputalsouseTestpin）：
		*  - fouritemscombinemethod kind onerulego `t(key)`，languagecutreplacebydictionaryselfResponsible；
		*  - remainingValue**originalsampleReturn**（Charsstringtransform），absolutenot Fallback tocertainitemsDefault kind —— dirtyDataneedletcallsidelookSee；
		*  - use `hasOwn` andnot `map[kind] ?? kind` queryTable：`kind: '__proto__'` / `'constructor'`
		*    inpairimageliteralupwillhitPrototypebecomemember（Returnfuncnumber/pairimage），React renderpairimagewilldirectlythrow
		*    "Objects are not valid as a React child"。non kind OfKeymustwhenbecomeillegalValueHandle。
		* @module dsh-project-memory/client/kind-label
		*/
		/** kind → dictionary key（uniqueonecopy；And locales.ts Of `mem.kind.*` oneonepairshould）。 */
		const KIND_LABEL_KEYS = Object.freeze({
			lesson: "mem.kind.lesson",
			decision: "mem.kind.decision",
			procedure: "mem.kind.procedure",
			experience: "mem.kind.experience"
		});
		/**
		* oneItemsmemoryOf kind display name。
		* @param {unknown} kind - memoryItemsitemOf kind（maybemissing/dirtyValue）。
		* @param {any} t - translatefuncnumber。thisIndeliberatenot narrowbecome `(key: string) => string`：ComponentOf t is
		*   `ReturnType<typeof createTranslate>`（key fordictionaryliteralandcollect），narrowwillletstrict modestyledownOf
		*   funcnumberParameterreversechangeCheckrejectcall；key thisbodybythisModulemastermanage，callsideonlyneedneed"cantranslateoneCharsstring key"。
		* @returns {string} thisgroundtransformafterOfTag；illegal kind originalsampleCharsstringtransform。
		*/
		function insightKindLabel(kind, t) {
			const key = typeof kind === "string" && Object.hasOwn(KIND_LABEL_KEYS, kind) ? KIND_LABEL_KEYS[kind] : null;
			if (key === null) return String(kind ?? "");
			return t(key);
		}
		// src/client/task-hooks.ts
		/**
		* Task Panel Hooks — Stepsstep drag interaction logic（useTaskDrag）。
		* onlyDependency react + task-data-store type，dont touchData/UI store。
		*/
		/**
		* useTaskDrag — Stepsstep drag reorder（bindTaskinner，sameTaskcardOfStepsstepRowmove between）。
		*
		* interactionModel（dragfullprocessbyhold mousemark）：
		*  - StepsstepRowupbydown（leftKey、nonbybutton/input area）→ intoenterprebrowse；
		*  - byhold 350ms not loose，Orbyholdaftermoveexceed 6px → wakestartfollowwithmousemarkOffloatghostcard；
		*  - ghost hovertothisTaskcardinnerOfStepsstepRowtimedisplayblue insertenterline（uphalf=insertto thatRowbefore，downhalf=insertto thatRowafter）；
		*  - loosemanual（mouseup）：fallinhaveeffectposition → onReorder fallitem；fallincardexternal/otherOfTaskcard/originalRow
		*    （insertenterselfbeforeafter）/bybuttonioenterwaitcontrolup → Cancel；
		*  - 350ms inneroriginalgroundloosemanual = normalpointhit，not producegenerateghost；Esc → Cancel。
		*/
		function useTaskDrag(taskId, isBound, onReorder) {
			const [dragState, setDragState] = (0, react.useState)(null);
			const [dropTargetIndex, setDropTargetIndex] = (0, react.useState)(null);
			const dragRef = (0, react.useRef)(dragState);
			dragRef.current = dragState;
			const longPressTimer = (0, react.useRef)(void 0);
			const dragOrigin = (0, react.useRef)(null);
			const clearTimer = (0, react.useCallback)(() => {
				if (longPressTimer.current !== void 0) {
					window.clearTimeout(longPressTimer.current);
					longPressTimer.current = void 0;
				}
			}, []);
			const cancelDrag = (0, react.useCallback)(() => {
				clearTimer();
				dragOrigin.current = null;
				document.body.style.userSelect = "";
				setDropTargetIndex(null);
				setDragState(null);
			}, [clearTimer]);
			const startDrag = (0, react.useCallback)((fromIndex, stepContent, e) => {
				if (!isBound || e.button !== 0) return;
				if (dragRef.current) return;
				e.preventDefault();
				e.stopPropagation();
				document.body.style.userSelect = "none";
				dragOrigin.current = {
					x: e.clientX,
					y: e.clientY
				};
				setDropTargetIndex(null);
				setDragState({
					fromIndex,
					stepContent,
					clientX: e.clientX,
					clientY: e.clientY,
					dragging: false
				});
				clearTimer();
				longPressTimer.current = window.setTimeout(() => {
					longPressTimer.current = void 0;
					setDragState((prev) => prev ? {
						...prev,
						dragging: true
					} : null);
				}, 350);
			}, [isBound, clearTimer]);
			/** calculatecalculatecertainRowup y sitmarkpairshouldOfinsertenterpos（Rownumberdownmark：uphalf=thatRowbefore，downhalf=thatRowafter）；nonthisTaskcardReturn null */
			const dropIndexAt = (0, react.useCallback)((row, clientY) => {
				const parentOl = row.closest("ol");
				if (!parentOl || !parentOl.closest(`article[data-task-id="${taskId}"]`)) return null;
				const index = Array.from(parentOl.children).indexOf(row);
				const rect = row.getBoundingClientRect();
				return clientY < rect.top + rect.height / 2 ? index : index + 1;
			}, [taskId]);
			/** in (x,y) placeendcalculate：hithaveeffectfallpointrulerepeatqueue，OtherwiseCancel；andEndthistimesdrag */
			const commitDrop = (0, react.useCallback)((x, y) => {
				const cur = dragRef.current;
				if (!cur || !cur.dragging) return;
				const el = document.elementFromPoint(x, y);
				if (el && !el.closest("button, input, textarea, a")) {
					const row = el.closest("[data-step-row]");
					if (row) {
						const drop = dropIndexAt(row, y);
						if (drop !== null) {
							if ((drop > cur.fromIndex ? drop - 1 : drop) !== cur.fromIndex) onReorder(cur.fromIndex, drop);
						}
					}
				}
				cancelDrag();
			}, [
				dropIndexAt,
				onReorder,
				cancelDrag
			]);
			const active = dragState !== null;
			(0, react.useEffect)(() => {
				if (!active) return;
				const onMouseMove = (e) => {
					const cur = dragRef.current;
					if (!cur) return;
					if (!cur.dragging) {
						const origin = dragOrigin.current;
						if (!origin) return;
						if (Math.hypot(e.clientX - origin.x, e.clientY - origin.y) < 6) return;
						clearTimer();
						setDragState((prev) => prev ? {
							...prev,
							dragging: true,
							clientX: e.clientX,
							clientY: e.clientY
						} : null);
					} else setDragState((prev) => prev ? {
						...prev,
						clientX: e.clientX,
						clientY: e.clientY
					} : null);
					const row = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-step-row]");
					setDropTargetIndex(row ? dropIndexAt(row, e.clientY) : null);
				};
				const onMouseUp = (e) => {
					const cur = dragRef.current;
					if (!cur) return;
					if (cur.dragging) commitDrop(e.clientX, e.clientY);
					else cancelDrag();
				};
				const onClick = (e) => {
					const cur = dragRef.current;
					if (!cur || !cur.dragging) return;
					commitDrop(e.clientX, e.clientY);
				};
				const onKeyDown = (e) => {
					if (e.key === "Escape") cancelDrag();
				};
				window.addEventListener("mousemove", onMouseMove);
				window.addEventListener("mouseup", onMouseUp);
				window.addEventListener("click", onClick, true);
				window.addEventListener("keydown", onKeyDown);
				return () => {
					window.removeEventListener("mousemove", onMouseMove);
					window.removeEventListener("mouseup", onMouseUp);
					window.removeEventListener("click", onClick, true);
					window.removeEventListener("keydown", onKeyDown);
					document.body.style.userSelect = "";
				};
			}, [
				active,
				taskId,
				dropIndexAt,
				onReorder,
				cancelDrag,
				commitDrop
			]);
			(0, react.useEffect)(() => () => clearTimer(), [clearTimer]);
			return {
				dragState,
				dropTargetIndex,
				startDrag,
				cancelDrag
			};
		}
		// src/util/relative-time.js
		/**
		* mutualpairtime（Chinese）Ofunique implementation：panel、`list_tasks`、`/tasks` shared。
		*
		* two placescallsidepair"timebroken"OfphasewaitDifferent，placewith fallback isParameterandnotnthtwocopyimplement：
		*   - ServiceendputItemsitemhand overgiveModel，omittimewilllike"nonetimeInfo"，Default `'unknown'`；
		*   - panelisgivepersonlookOf，timebaddonethenkeepempty，not displaydirtychar。
		*
		* clientolddeputythisuse `new Date(iso).getTime()` directlycalculate diff：illegal ISO getto NaN，onepathcomparecompareallnot becomestand，
		* mostafterrenderbecome "NaNdaybefore"。receivecollecttothiscopyafter，illegal/missingtimeonerulego fallback（andnoteachwriteonesetcriteria）。
		* @param {string} [iso] ISO timepoke
		* @param {string} [fallback] ParseFailtimeOftextcase
		* @returns {string}
		*/
		function timeAgo(iso, fallback = "unknown") {
			const t = Date.parse(iso ?? "");
			if (!Number.isFinite(t)) return fallback;
			const diff = Date.now() - t;
			const m = Math.floor(diff / 6e4);
			if (m < 1) return "justjust";
			if (m < 60) return `${m}divideclockbefore`;
			const h = Math.floor(m / 60);
			if (h < 24) return `${h}smalltimebefore`;
			return `${Math.floor(h / 24)}daybefore`;
		}
		// \0dsh-css:src/client/TaskPanel.module.css.mjs
		const css$2 = ".i54Wjq_panel{pointer-events:auto;background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base,#fff));border:1px solid var(--dsw-alias-border-l2,#7f7f7f4d);border-radius:14px;flex-direction:column;width:380px;max-width:calc(100vw - 24px);max-height:min(70vh,640px);font-family:inherit;animation:.18s ease-out i54Wjq_panelIn;display:flex;position:fixed;overflow:hidden;box-shadow:0 12px 32px #00000029,0 2px 8px #00000014}@keyframes i54Wjq_panelIn{0%{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}.i54Wjq_dragHandle{cursor:grab;z-index:1;justify-content:center;align-items:center;height:12px;display:flex;position:absolute;top:0;left:0;right:0}.i54Wjq_dragHandle:active{cursor:grabbing}.i54Wjq_handleGrip{background:var(--dsw-alias-separator-primary,#7f7f7f59);opacity:.8;border-radius:2px;width:32px;height:3px}.i54Wjq_header{border-bottom:1px solid var(--dsw-alias-border-l1,#7f7f7f2e);-webkit-user-select:none;user-select:none;justify-content:space-between;align-items:center;gap:8px;padding:10px 10px 8px 14px;display:flex}.i54Wjq_headerLeft{align-items:center;gap:6px;min-width:0;display:flex}.i54Wjq_headerIcon{color:var(--dsw-alias-label-secondary);flex:none}.i54Wjq_headerTitle{color:var(--dsw-alias-label-primary);white-space:nowrap;margin:0;font-size:13px;font-weight:600;line-height:20px}.i54Wjq_headerRight{align-items:center;gap:2px;margin-left:auto;display:flex}.i54Wjq_hintsOff{opacity:.45}.i54Wjq_hintsOff:hover{opacity:.75}.i54Wjq_counts{color:var(--dsw-alias-label-tertiary);white-space:nowrap;margin-right:4px;font-size:11px;line-height:16px}.i54Wjq_boundBadge{color:var(--dsw-alias-label-primary-foreground,#fff);background:var(--dsw-alias-button-primary-fill,#3a6ef5);white-space:nowrap;border-radius:7px;flex:none;padding:0 6px;font-size:10px;line-height:14px}.i54Wjq_notice{color:var(--dsw-alias-state-warn-label,#b7791f);background:var(--dsw-alias-interactive-bg-hover,#7f7f7f1a);word-break:break-all;border-radius:8px;margin:8px 12px 0;padding:6px 10px;font-size:12px;line-height:18px}.i54Wjq_taskList{scrollbar-width:thin;scrollbar-color:var(--dsw-alias-scrollbar-bg-l2,transparent) transparent;flex-direction:column;gap:6px;padding:8px;display:flex;overflow-y:auto}.i54Wjq_emptyState{text-align:center;color:var(--dsw-alias-label-secondary);padding:36px 24px 30px}.i54Wjq_emptyTitle{color:var(--dsw-alias-label-primary);margin:0 0 6px;font-size:13px;font-weight:600}.i54Wjq_emptyDesc{color:var(--dsw-alias-label-tertiary);margin:0;font-size:12px;line-height:20px}.i54Wjq_syncHint{color:var(--dsw-alias-label-dimmed);justify-content:center;align-items:center;gap:6px;margin:10px 0 0;font-size:11px;display:flex}.i54Wjq_card{border:1px solid var(--dsw-alias-border-l1,#7f7f7f29);background:var(--dsw-alias-bg-base,transparent);border-radius:10px;transition:border-color .15s;overflow:hidden}.i54Wjq_cardBound{border-color:var(--dsw-alias-border-l3,#7f7f7f59);box-shadow:inset 0 0 0 .5px var(--dsw-alias-border-l3,transparent)}.i54Wjq_cardHead{cursor:pointer;text-align:left;background:0 0;border:none;justify-content:space-between;align-items:center;gap:8px;width:100%;padding:8px 10px 7px;display:flex}.i54Wjq_cardHead:hover{background:var(--dsw-alias-interactive-bg-hover,#7f7f7f14)}.i54Wjq_cardTitleRow{align-items:center;gap:6px;min-width:0;display:flex}.i54Wjq_cardTitle{color:var(--dsw-alias-label-primary);white-space:nowrap;text-overflow:ellipsis;font-size:13px;font-weight:500;line-height:20px;overflow:hidden}.i54Wjq_cardMeta{color:var(--dsw-alias-label-tertiary);flex:none;align-items:center;gap:8px;display:flex}.i54Wjq_progressText{font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px}.i54Wjq_updated{color:var(--dsw-alias-label-dimmed);font-size:10px;line-height:14px}.i54Wjq_chevron{color:var(--dsw-alias-label-tertiary);display:inline-flex}.i54Wjq_track{background:var(--dsw-alias-interactive-bg-hover,#7f7f7f1f);border-radius:1px;height:2px;margin:0 10px 6px;overflow:hidden}.i54Wjq_trackFill{background:var(--dsw-alias-label-primary-bluish,var(--dsw-alias-button-primary-fill,#3a6ef5));border-radius:1px;height:100%;transition:width .2s}.i54Wjq_cardBody{border-top:1px solid var(--dsw-alias-border-l1,#7f7f7f24);overscroll-behavior:contain;max-height:300px;padding:8px 10px 10px;overflow-y:auto}.i54Wjq_section{margin-bottom:8px}.i54Wjq_section:last-child{margin-bottom:0}.i54Wjq_sectionLabel{color:var(--dsw-alias-label-secondary);align-items:center;gap:6px;margin-bottom:4px;font-size:11px;line-height:16px;display:flex}.i54Wjq_sectionCount{background:var(--dsw-alias-interactive-bg-hover,#7f7f7f1a);color:var(--dsw-alias-label-tertiary);border-radius:6px;padding:0 5px;font-size:10px;line-height:14px}.i54Wjq_stepsList{flex-direction:column;gap:1px;margin:0;padding:0;list-style:none;display:flex}.i54Wjq_stepRow{align-items:flex-start;gap:7px;padding:3px 2px;display:flex}.i54Wjq_stepRow>svg{flex:none;margin-top:2px}.i54Wjq_stepDone{color:var(--dsw-alias-label-dimmed)}.i54Wjq_stepRun{color:var(--dsw-alias-label-primary-bluish,#3a6ef5)}.i54Wjq_stepPending{background:var(--dsw-alias-border-l3,#7f7f7f80);border-radius:50%;flex:none;width:8px;height:8px;margin:5px 3px}.i54Wjq_stepContent{color:var(--dsw-alias-label-secondary);word-break:break-word;white-space:pre-wrap;font-size:12px;line-height:20px}.i54Wjq_stepContentDone{color:var(--dsw-alias-label-dimmed);text-decoration:line-through}.i54Wjq_stepContentRun{color:var(--dsw-alias-label-primary)}.i54Wjq_muted{color:var(--dsw-alias-label-dimmed);font-size:11px;line-height:18px}.i54Wjq_filesList{flex-direction:column;margin:0;padding:0;list-style:none;display:flex}.i54Wjq_fileRow{cursor:pointer;text-align:left;background:0 0;border:none;border-radius:6px;align-items:center;gap:6px;width:100%;padding:3px 4px;display:flex}.i54Wjq_fileRow:hover{background:var(--dsw-alias-interactive-bg-hover,#7f7f7f14)}.i54Wjq_fileDot{background:var(--dsw-alias-border-l3,#7f7f7f80);border-radius:50%;flex:none;width:5px;height:5px}.i54Wjq_filePath{color:var(--dsw-alias-label-secondary);white-space:nowrap;text-overflow:ellipsis;text-align:left;direction:rtl;font-family:ui-monospace,SF Mono,Menlo,Consolas,monospace;font-size:11px;line-height:18px;overflow:hidden}.i54Wjq_fileLine{color:var(--dsw-alias-label-dimmed);flex:none;font-size:10px;line-height:18px}.i54Wjq_cardFooter{gap:6px;margin-top:8px;display:flex}@media (prefers-reduced-motion:reduce){.i54Wjq_panel{animation:none}.i54Wjq_trackFill,.i54Wjq_card{transition:none}}.i54Wjq_miniBar{border:1px solid var(--dsw-alias-border-l3,#7f7f7f4d);background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base,#fff));max-width:min(46vw,340px);height:34px;color:var(--dsw-alias-label-primary);cursor:grab;-webkit-user-select:none;user-select:none;pointer-events:auto;border-radius:999px;align-items:center;gap:7px;padding:0 12px;font-size:12px;line-height:18px;transition:background .15s,border-color .15s;display:inline-flex;position:fixed;box-shadow:0 6px 20px #00000024,0 1px 4px #00000014}.i54Wjq_miniBar:active{cursor:grabbing}.i54Wjq_miniBar:hover{background:var(--dsw-alias-interactive-bg-hover,#7f7f7f14)}.i54Wjq_miniIcon{color:var(--dsw-alias-label-secondary);flex:none}.i54Wjq_miniText{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}.i54Wjq_miniChevron{color:var(--dsw-alias-label-tertiary);flex:none}.i54Wjq_taskList{flex:auto;min-height:0;max-height:min(480px,56vh)}.i54Wjq_card{flex-direction:column;flex:none;display:flex}.i54Wjq_boundaryFallback{border:1px solid var(--dsw-alias-border-l3,#7f7f7f4d);background:var(--dsw-alias-bg-layer-2,#fff);color:var(--dsw-alias-label-secondary);cursor:pointer;pointer-events:auto;border-radius:999px;padding:4px 10px;font-size:12px;line-height:18px;position:fixed;top:64px;right:16px}.i54Wjq_stepToggle{cursor:pointer;background:0 0;border:none;border-radius:4px;flex:none;align-items:center;margin-top:2px;padding:0;display:inline-flex}.i54Wjq_stepToggle:hover{background:var(--dsw-alias-interactive-bg-hover,#7f7f7f1f)}.i54Wjq_stepToggle:disabled{cursor:default;opacity:.5}.i54Wjq_stepEditable{cursor:text;border-radius:3px}.i54Wjq_stepEditable:hover{outline:1px dashed var(--dsw-alias-border-l3,#7f7f7f66);outline-offset:1px}.i54Wjq_stepInput{box-sizing:border-box;width:auto;min-width:0;font:inherit;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base,transparent);border:1px solid var(--dsw-alias-border-l3,#7f7f7f73);border-radius:5px;flex:auto;padding:0 5px;font-size:12px;line-height:20px}.i54Wjq_editorArea{box-sizing:border-box;min-width:0;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-base,transparent);border:1px solid var(--dsw-alias-border-l3,#7f7f7f73);resize:none;vertical-align:middle;cursor:text;white-space:pre-wrap;word-break:break-word;border-radius:5px;flex:1;margin:0;padding:2px 5px;font-family:inherit;font-size:12px;line-height:20px;overflow:hidden}.i54Wjq_editorArea:focus{border-color:var(--dsw-alias-border-l3,#7f7f7f99);outline:none}.i54Wjq_stepDragging{opacity:.3;background:var(--dsw-alias-interactive-bg-hover,#7f7f7f14)}.i54Wjq_cardTitleEditable{cursor:text;border-radius:3px}.i54Wjq_cardTitleEditable:hover{outline:1px dashed var(--dsw-alias-border-l3,#7f7f7f66);outline-offset:1px}.i54Wjq_panel[data-theme=glass],.i54Wjq_miniBar[data-theme=glass]{background:color-mix(in srgb, var(--dsw-alias-bg-layer-2,#fff) 90%, transparent);-webkit-backdrop-filter:blur(18px)saturate(1.2);border:1px solid color-mix(in srgb, var(--dsw-alias-border-l2,#7f7f7f4d) 80%, transparent)}.i54Wjq_panel[data-theme=glass] .i54Wjq_card{background:color-mix(in srgb, var(--dsw-alias-bg-base,transparent) 84%, transparent);border-color:color-mix(in srgb, var(--dsw-alias-border-l1,#7f7f7f29) 60%, transparent)}.i54Wjq_panel[data-theme=glass] .i54Wjq_cardBody{border-top-color:color-mix(in srgb, var(--dsw-alias-border-l1,#7f7f7f24) 60%, transparent)}@media (prefers-reduced-transparency:reduce){.i54Wjq_panel[data-theme=glass],.i54Wjq_miniBar[data-theme=glass]{background:var(--dsw-alias-bg-layer-2,#fff);-webkit-backdrop-filter:none;backdrop-filter:none}.i54Wjq_panel[data-theme=glass] .i54Wjq_card{background:var(--dsw-alias-bg-base,transparent)}}@supports not ((-webkit-backdrop-filter:blur(1px)) or (backdrop-filter:blur(1px))){.i54Wjq_panel[data-theme=glass],.i54Wjq_miniBar[data-theme=glass]{background:var(--dsw-alias-bg-layer-2,#fff)}}.i54Wjq_panel[data-theme=brutal]{box-shadow:none;border-width:1px;border-radius:6px}.i54Wjq_panel[data-theme=brutal] .i54Wjq_card{border:1px solid var(--dsw-alias-border-l3,#7f7f7f6b);background:var(--dsw-alias-bg-base,transparent);box-shadow:none;border-radius:3px}.i54Wjq_panel[data-theme=brutal] .i54Wjq_cardHead{padding:7px 10px 6px}.i54Wjq_panel[data-theme=brutal] .i54Wjq_cardTitle{letter-spacing:.01em;font-weight:650}.i54Wjq_panel[data-theme=brutal] .i54Wjq_headerTitle{letter-spacing:.03em}.i54Wjq_panel[data-theme=brutal] .i54Wjq_boundBadge{border-radius:2px}.i54Wjq_panel[data-theme=brutal] .i54Wjq_track{border-radius:0;height:3px}.i54Wjq_panel[data-theme=brutal] .i54Wjq_trackFill{border-radius:0}.i54Wjq_panel[data-theme=brutal] .i54Wjq_cardBody{border-top:1px solid var(--dsw-alias-border-l2,#7f7f7f3d)}.i54Wjq_panel[data-theme=mono] .i54Wjq_headerTitle,.i54Wjq_panel[data-theme=mono] .i54Wjq_counts,.i54Wjq_panel[data-theme=mono] .i54Wjq_cardTitle,.i54Wjq_panel[data-theme=mono] .i54Wjq_progressText,.i54Wjq_panel[data-theme=mono] .i54Wjq_stepContent,.i54Wjq_panel[data-theme=mono] .i54Wjq_filePath{font-family:ui-monospace,SF Mono,Menlo,Consolas,Liberation Mono,monospace}.i54Wjq_panel[data-theme=mono] .i54Wjq_cardTitle{font-size:12px}.i54Wjq_panel[data-theme=mono] .i54Wjq_stepContent{font-size:11.5px}.i54Wjq_panel[data-theme=mono] .i54Wjq_card{border-radius:5px}.i54Wjq_panel[data-theme=mono] .i54Wjq_trackFill{border-radius:0}.i54Wjq_panel[data-theme=mono] .i54Wjq_stepPending{border-radius:1px}.i54Wjq_panel[data-theme=mono] .i54Wjq_updated{letter-spacing:.02em}.i54Wjq_headerIconBtn{color:inherit;cursor:pointer;background:0 0;border:none;border-radius:0;flex:none;justify-content:center;align-items:center;margin:0;padding:0;display:inline-flex}.i54Wjq_headerIcon{color:var(--dsw-alias-label-secondary);flex:none;display:block}.i54Wjq_headerLeft{min-width:0}.i54Wjq_headerTitle{text-overflow:ellipsis;flex:0 auto;min-width:0;overflow:hidden}.i54Wjq_headerRight{min-width:0}.i54Wjq_counts{text-overflow:ellipsis;flex:none;max-width:45%;margin-left:auto;overflow:hidden}.i54Wjq_dragGhost{pointer-events:none;z-index:9999;transition:left 50ms,top 50ms;position:fixed;transform:translate(-50%,-50%)}.i54Wjq_dragGhostCard{background:var(--dsw-alias-bg-layer-2,var(--dsw-alias-bg-base,#fff));border:1px solid var(--dsw-alias-border-l3,#7f7f7f59);color:var(--dsw-alias-label-primary);white-space:nowrap;border-radius:8px;align-items:center;gap:8px;max-width:280px;padding:8px 12px;font-size:12px;line-height:20px;display:inline-flex;transform:scale(.9);box-shadow:0 8px 24px #0000002e,0 2px 8px #0000001a}.i54Wjq_dragGhostContent{text-overflow:ellipsis;word-break:break-word;flex:1;min-width:0;overflow:hidden}.i54Wjq_dragGhostClose{width:20px;height:20px;color:var(--dsw-alias-label-tertiary);cursor:pointer;opacity:.6;background:0 0;border:none;border-radius:4px;flex:none;justify-content:center;align-items:center;margin-left:8px;font-size:16px;line-height:1;transition:opacity .15s,background .15s,color .15s;display:inline-flex}.i54Wjq_dragGhostClose:hover{opacity:1;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-interactive-bg-hover,#7f7f7f1f)}.i54Wjq_dropTargetBefore{position:relative}.i54Wjq_dropTargetBefore:before{content:\"\";background:var(--dsw-alias-button-primary-fill,#3a6ef5);height:2px;box-shadow:0 0 4px var(--dsw-alias-button-primary-fill,#3a6ef5);border-radius:1px;animation:.8s ease-in-out infinite i54Wjq_dropPulse;position:absolute;top:-1px;left:0;right:0}.i54Wjq_dropTargetAfter{position:relative}.i54Wjq_dropTargetAfter:after{content:\"\";background:var(--dsw-alias-button-primary-fill,#3a6ef5);height:2px;box-shadow:0 0 4px var(--dsw-alias-button-primary-fill,#3a6ef5);border-radius:1px;animation:.8s ease-in-out infinite i54Wjq_dropPulse;position:absolute;bottom:-1px;left:0;right:0}@keyframes i54Wjq_dropPulse{0%,to{opacity:.6}50%{opacity:1}}.i54Wjq_memoryPane{flex-direction:column;gap:6px;max-height:480px;padding:8px 10px 10px;display:flex;overflow:auto}.i54Wjq_memToolbar{justify-content:space-between;align-items:center;gap:8px;display:flex}.i54Wjq_memCount{opacity:.75;font-size:12px;font-weight:600}.i54Wjq_memList{flex-direction:column;gap:6px;display:flex}.i54Wjq_memSentinel{flex:none;height:1px}.i54Wjq_memFooter{flex-direction:column;align-items:center;gap:4px;padding:6px 0 2px;font-size:12px;display:flex}.i54Wjq_memRow{border:1px solid var(--dsw-border-weak,#80808040);background:color-mix(in srgb, var(--dsw-bg-secondary,#f5f5f5) 45%, transparent);content-visibility:auto;contain-intrinsic-size:auto 76px;border-radius:6px;flex-direction:column;gap:4px;padding:6px 8px;display:flex}.i54Wjq_memRowArchived{opacity:.55}.i54Wjq_memRowMain{flex-direction:column;gap:2px;display:flex}.i54Wjq_memTitle{word-break:break-word;align-items:flex-start;gap:6px;font-size:13px;line-height:1.35;display:flex}.i54Wjq_kindBadge{background:var(--dsw-accent-soft,#5078ff26);color:var(--dsw-accent,#4d6bfe);border-radius:4px;flex:none;padding:0 5px;font-size:11px;line-height:1.5}.i54Wjq_memMeta{flex-wrap:wrap;align-items:center;gap:4px;display:flex}.i54Wjq_badge{background:color-mix(in srgb, var(--dsw-fg,#222) 8%, transparent);border-radius:4px;padding:0 5px;font-size:11px;line-height:1.5}.i54Wjq_badgeDraft{color:#b26a00;background:#ffb40029}.i54Wjq_badgeArchived{opacity:.8}.i54Wjq_memBody{opacity:.8;word-break:break-word;font-size:12px}.i54Wjq_memActs{flex-wrap:wrap;gap:4px;display:flex}.i54Wjq_memToolbarActs{align-items:center;gap:6px;display:flex}.i54Wjq_memNew{border:1px solid var(--dsw-border-weak,#80808040);border-radius:6px;flex-direction:column;gap:6px;padding:8px;display:flex}.i54Wjq_memNewRow{align-items:center;gap:8px;display:flex}.i54Wjq_memLabel{opacity:.8;align-items:center;gap:6px;font-size:12px;display:inline-flex}.i54Wjq_memNew select,.i54Wjq_memNew textarea{box-sizing:border-box;width:100%}";
		const tagId$2 = "@dsh-verified/dsh-project-memory/TaskPanel.module.css";
		if (typeof document !== "undefined") {
			const selector = "style[data-plugin-css=" + JSON.stringify(tagId$2) + "]";
			const existing = document.querySelector(selector);
			if (existing) existing.textContent = css$2;
			else {
				const tag = document.createElement("style");
				tag.dataset.plugin = "@dsh-verified/dsh-project-memory";
				tag.dataset.pluginCss = tagId$2;
				tag.textContent = css$2;
				document.head.appendChild(tag);
			}
		}
		var TaskPanel_module_css_default = {
			"badge": "i54Wjq_badge",
			"badgeArchived": "i54Wjq_badgeArchived",
			"badgeDraft": "i54Wjq_badgeDraft",
			"boundBadge": "i54Wjq_boundBadge",
			"boundaryFallback": "i54Wjq_boundaryFallback",
			"card": "i54Wjq_card",
			"cardBody": "i54Wjq_cardBody",
			"cardBound": "i54Wjq_cardBound",
			"cardFooter": "i54Wjq_cardFooter",
			"cardHead": "i54Wjq_cardHead",
			"cardMeta": "i54Wjq_cardMeta",
			"cardTitle": "i54Wjq_cardTitle",
			"cardTitleEditable": "i54Wjq_cardTitleEditable",
			"cardTitleRow": "i54Wjq_cardTitleRow",
			"chevron": "i54Wjq_chevron",
			"counts": "i54Wjq_counts",
			"dragGhost": "i54Wjq_dragGhost",
			"dragGhostCard": "i54Wjq_dragGhostCard",
			"dragGhostClose": "i54Wjq_dragGhostClose",
			"dragGhostContent": "i54Wjq_dragGhostContent",
			"dragHandle": "i54Wjq_dragHandle",
			"dropPulse": "i54Wjq_dropPulse",
			"dropTargetAfter": "i54Wjq_dropTargetAfter",
			"dropTargetBefore": "i54Wjq_dropTargetBefore",
			"editorArea": "i54Wjq_editorArea",
			"emptyDesc": "i54Wjq_emptyDesc",
			"emptyState": "i54Wjq_emptyState",
			"emptyTitle": "i54Wjq_emptyTitle",
			"fileDot": "i54Wjq_fileDot",
			"fileLine": "i54Wjq_fileLine",
			"filePath": "i54Wjq_filePath",
			"fileRow": "i54Wjq_fileRow",
			"filesList": "i54Wjq_filesList",
			"handleGrip": "i54Wjq_handleGrip",
			"header": "i54Wjq_header",
			"headerIcon": "i54Wjq_headerIcon",
			"headerIconBtn": "i54Wjq_headerIconBtn",
			"headerLeft": "i54Wjq_headerLeft",
			"headerRight": "i54Wjq_headerRight",
			"headerTitle": "i54Wjq_headerTitle",
			"hintsOff": "i54Wjq_hintsOff",
			"kindBadge": "i54Wjq_kindBadge",
			"memActs": "i54Wjq_memActs",
			"memBody": "i54Wjq_memBody",
			"memCount": "i54Wjq_memCount",
			"memFooter": "i54Wjq_memFooter",
			"memLabel": "i54Wjq_memLabel",
			"memList": "i54Wjq_memList",
			"memMeta": "i54Wjq_memMeta",
			"memNew": "i54Wjq_memNew",
			"memNewRow": "i54Wjq_memNewRow",
			"memRow": "i54Wjq_memRow",
			"memRowArchived": "i54Wjq_memRowArchived",
			"memRowMain": "i54Wjq_memRowMain",
			"memSentinel": "i54Wjq_memSentinel",
			"memTitle": "i54Wjq_memTitle",
			"memToolbar": "i54Wjq_memToolbar",
			"memToolbarActs": "i54Wjq_memToolbarActs",
			"memoryPane": "i54Wjq_memoryPane",
			"miniBar": "i54Wjq_miniBar",
			"miniChevron": "i54Wjq_miniChevron",
			"miniIcon": "i54Wjq_miniIcon",
			"miniText": "i54Wjq_miniText",
			"muted": "i54Wjq_muted",
			"notice": "i54Wjq_notice",
			"panel": "i54Wjq_panel",
			"panelIn": "i54Wjq_panelIn",
			"progressText": "i54Wjq_progressText",
			"section": "i54Wjq_section",
			"sectionCount": "i54Wjq_sectionCount",
			"sectionLabel": "i54Wjq_sectionLabel",
			"stepContent": "i54Wjq_stepContent",
			"stepContentDone": "i54Wjq_stepContentDone",
			"stepContentRun": "i54Wjq_stepContentRun",
			"stepDone": "i54Wjq_stepDone",
			"stepDragging": "i54Wjq_stepDragging",
			"stepEditable": "i54Wjq_stepEditable",
			"stepInput": "i54Wjq_stepInput",
			"stepPending": "i54Wjq_stepPending",
			"stepRow": "i54Wjq_stepRow",
			"stepRun": "i54Wjq_stepRun",
			"stepToggle": "i54Wjq_stepToggle",
			"stepsList": "i54Wjq_stepsList",
			"syncHint": "i54Wjq_syncHint",
			"taskList": "i54Wjq_taskList",
			"track": "i54Wjq_track",
			"trackFill": "i54Wjq_trackFill",
			"updated": "i54Wjq_updated"
		};
		// src/client/TaskComponents.tsx
		/**
		* Task Panel Presentational Component — MiniBar（fold miniItems）And TaskCard（Taskcard）。
		* pure render + card localRowinternal edit/dragState，Actionvia props Callbackhand overgivecontaindevice（TaskPanel.tsx）。
		*/
		function StepIcon({ status }) {
			if (status === "completed") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconCheckOutline16, { className: TaskPanel_module_css_default.stepDone });
			if (status === "in_progress") return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconPlayOutline16, { className: TaskPanel_module_css_default.stepRun });
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: TaskPanel_module_css_default.stepPending });
		}
		/**
		* double clickjudgewindowport（ms）。
		* Singlehit（such ascardexpand/collapse）willdelaythattimelongExecute：ifphaseintervalreceivetonthtwotimespointhitruleby“double click”HandleandCancelSinglehit，
		* fromandavoid“nthonedownfirstexpand/collapse、layoutposmoveafternthtwodownpointnot reachitemmark”Ofproblem。
		* numberValueiscanperceiveAndcanrelypropertyOffoldmid：toosmallslowdouble clickwillinvalid，toolargeSinglehitwillshow“flesh”。
		*/
		const CLICK_SINGLE_DELAY_MS = 250;
		function InlineEditor({ value, className, maxRows = 8, disabled = false, onValueChange, onCommit, onCancel }) {
			const ref = (0, react.useRef)(null);
			(0, react.useLayoutEffect)(() => {
				const el = ref.current;
				if (!el) return;
				el.style.height = "auto";
				const cs = getComputedStyle(el);
				const lineHeight = parseFloat(cs.lineHeight) || 20;
				const padV = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
				const borderV = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
				const cap = maxRows * lineHeight + padV + borderV;
				const height = Math.min(el.scrollHeight, cap);
				el.style.height = `${height}px`;
				el.style.overflowY = el.scrollHeight > cap ? "auto" : "hidden";
			}, [value, maxRows]);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
				ref,
				className,
				rows: 1,
				value,
				autoFocus: true,
				disabled,
				spellCheck: false,
				onChange: (e) => onValueChange(e.target.value),
				onFocus: (e) => {
					const len = e.target.value.length;
					e.target.setSelectionRange(len, len);
				},
				onBlur: onCommit,
				onKeyDown: (e) => {
					if (e.key === "Enter" && !e.shiftKey) {
						e.preventDefault();
						onCommit();
					} else if (e.key === "Escape") {
						e.preventDefault();
						onCancel();
					}
				}
			});
		}
		function MiniBar({ label, hint, showHints, position, theme, onMove, open }) {
			const barRef = (0, react.useRef)(null);
			const down = (0, react.useRef)(null);
			const onMouseDown = (e) => {
				if (e.button !== 0) return;
				const rect = barRef.current?.getBoundingClientRect();
				if (!rect) return;
				down.current = {
					dx: e.clientX - rect.left,
					dy: e.clientY - rect.top,
					sx: e.clientX,
					sy: e.clientY,
					moved: false
				};
				const onMoveEv = (ev) => {
					const d = down.current;
					if (!d) return;
					if (!d.moved && Math.abs(ev.clientX - d.sx) + Math.abs(ev.clientY - d.sy) > 4) d.moved = true;
					if (d.moved) {
						const w = barRef.current?.offsetWidth ?? 260;
						const h = barRef.current?.offsetHeight ?? 34;
						onMove({
							x: Math.max(8, Math.min(window.innerWidth - w - 8, ev.clientX - d.dx)),
							y: Math.max(8, Math.min(window.innerHeight - h - 8, ev.clientY - d.dy))
						});
					}
				};
				const onUpEv = () => {
					const d = down.current;
					down.current = null;
					window.removeEventListener("mousemove", onMoveEv);
					window.removeEventListener("mouseup", onUpEv);
					if (d && !d.moved) open();
				};
				window.addEventListener("mousemove", onMoveEv);
				window.addEventListener("mouseup", onUpEv);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: barRef,
				className: TaskPanel_module_css_default.miniBar,
				style: {
					left: position.x,
					top: position.y
				},
				"data-theme": theme === "native" ? void 0 : theme,
				onMouseDown,
				onKeyDown: (e) => {
					if (e.key === "Enter" || e.key === " ") {
						e.preventDefault();
						open();
					}
				},
				role: "button",
				tabIndex: 0,
				title: showHints ? hint : void 0,
				"aria-label": hint,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconFolderOpenOutline16, { className: TaskPanel_module_css_default.miniIcon }),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: TaskPanel_module_css_default.miniText,
						children: label
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronUpOutline14, { className: TaskPanel_module_css_default.miniChevron })
				]
			});
		}
		function TaskCard({ task, isBound, expanded, onToggleExpand, onSwitch, onUnbind, onArchive, onRename, onEditStep, onCycleStatus, onReorderSteps, onInsightAction, showHints, syncing, t }) {
			const steps = task.steps || [];
			const { dragState, dropTargetIndex, startDrag, cancelDrag } = useTaskDrag(task.id, isBound, onReorderSteps);
			const [stepEdit, setStepEdit] = (0, react.useState)(null);
			const [titleEdit, setTitleEdit] = (0, react.useState)(null);
			const done = steps.filter((s) => s.status === "completed").length;
			const pct = steps.length > 0 ? Math.round(done / steps.length * 100) : 0;
			const showStepsSection = !(task.teamTaskId && steps.length === 0);
			const showFilesSection = (task.files?.length ?? 0) > 0;
			const insights = Array.isArray(task.insights) ? task.insights : [];
			const showInsightsSection = Boolean(onInsightAction) && insights.length > 0;
			const hasBody = showStepsSection || showFilesSection || showInsightsSection;
			const commitStepEdit = (index) => {
				if (!stepEdit || stepEdit.index !== index) return;
				if (syncing) return;
				const value = stepEdit.value;
				setStepEdit(null);
				onEditStep(index, value);
			};
			const commitTitleEdit = () => {
				if (titleEdit === null) return;
				if (syncing) return;
				const value = titleEdit.value;
				setTitleEdit(null);
				onRename(value);
			};
			const headClickTimer = (0, react.useRef)(null);
			const suppressHeadClick = (0, react.useRef)(false);
			(0, react.useEffect)(() => () => {
				if (headClickTimer.current !== null) window.clearTimeout(headClickTimer.current);
			}, []);
			const handleHeadClick = (e) => {
				if (suppressHeadClick.current) {
					suppressHeadClick.current = false;
					return;
				}
				if (titleEdit !== null) return;
				const target = e.target;
				const onTitle = isBound && target.closest("[data-card-title]") !== null;
				if (headClickTimer.current !== null) {
					window.clearTimeout(headClickTimer.current);
					headClickTimer.current = null;
					if (onTitle) setTitleEdit({ value: String(task.title ?? "") });
					else onToggleExpand();
					return;
				}
				headClickTimer.current = window.setTimeout(() => {
					headClickTimer.current = null;
					onToggleExpand();
				}, CLICK_SINGLE_DELAY_MS);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("article", {
				"data-task-id": task.id,
				className: `${TaskPanel_module_css_default.card}${isBound ? ` ${TaskPanel_module_css_default.cardBound}` : ""}`,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: TaskPanel_module_css_default.cardHead,
						role: "button",
						tabIndex: 0,
						onClick: handleHeadClick,
						onKeyDown: (e) => {
							if (e.key === "Enter" || e.key === " ") {
								e.preventDefault();
								handleHeadClick(e);
							}
						},
						onMouseDownCapture: () => {
							if (titleEdit !== null) suppressHeadClick.current = true;
						},
						onDoubleClick: (e) => e.preventDefault(),
						"aria-expanded": expanded,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: TaskPanel_module_css_default.cardTitleRow,
							children: [isBound && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: TaskPanel_module_css_default.boundBadge,
								children: t("task.current")
							}), isBound && titleEdit !== null ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InlineEditor, {
								className: TaskPanel_module_css_default.editorArea,
								value: titleEdit.value,
								maxRows: 4,
								disabled: syncing,
								onValueChange: (value) => setTitleEdit({ value }),
								onCommit: commitTitleEdit,
								onCancel: () => setTitleEdit(null)
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								"data-card-title": true,
								className: `${TaskPanel_module_css_default.cardTitle}${isBound ? ` ${TaskPanel_module_css_default.cardTitleEditable}` : ""}`,
								title: isBound && showHints ? t("task.title-edit") : void 0,
								onDoubleClick: (e) => {
									e.preventDefault();
									e.stopPropagation();
									if (isBound && !syncing) setTitleEdit({ value: String(task.title ?? "") });
								},
								children: task.title
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: TaskPanel_module_css_default.cardMeta,
							children: [
								steps.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: TaskPanel_module_css_default.progressText,
									children: [
										done,
										"/",
										steps.length
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: TaskPanel_module_css_default.updated,
									children: timeAgo(task.updatedAt || task.lastActiveAt, "")
								}),
								hasBody && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: TaskPanel_module_css_default.chevron,
									children: expanded ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronUpOutline14, {}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronDownOutline14, {})
								})
							]
						})]
					}),
					steps.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: TaskPanel_module_css_default.track,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: TaskPanel_module_css_default.trackFill,
							style: { width: `${pct}%` }
						})
					}),
					expanded && hasBody && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: TaskPanel_module_css_default.cardBody,
						children: [
							showStepsSection && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: TaskPanel_module_css_default.section,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: TaskPanel_module_css_default.sectionLabel,
									children: [t("task.steps"), steps.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: TaskPanel_module_css_default.sectionCount,
										children: steps.length
									})]
								}), steps.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("ol", {
									className: TaskPanel_module_css_default.stepsList,
									children: steps.map((step, i) => {
										const stepIsEditing = stepEdit !== null && stepEdit.index === i;
										const stepIsDragging = dragState?.dragging && dragState.fromIndex === i;
										const isDropTarget = dropTargetIndex === i;
										const isDropTargetAfter = dropTargetIndex === i + 1;
										return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
											"data-step-row": true,
											className: `${TaskPanel_module_css_default.stepRow}${stepIsDragging ? ` ${TaskPanel_module_css_default.stepDragging}` : ""}${isDropTarget ? ` ${TaskPanel_module_css_default.dropTargetBefore}` : ""}${isDropTargetAfter ? ` ${TaskPanel_module_css_default.dropTargetAfter}` : ""}`,
											onMouseDown: (e) => {
												if (e.button !== 0) return;
												if (!isBound || syncing) return;
												if (e.target.closest("button, input, textarea, a")) return;
												startDrag(i, step.content, e);
											},
											children: [isBound ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: TaskPanel_module_css_default.stepToggle,
												disabled: syncing,
												onClick: (e) => {
													e.stopPropagation();
													onCycleStatus(i);
												},
												title: showHints ? `${t("step.completed")}/${t("step.in-progress")}/${t("step.pending")}` : void 0,
												children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StepIcon, { status: step.status })
											}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StepIcon, { status: step.status }), stepIsEditing ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(InlineEditor, {
												className: TaskPanel_module_css_default.editorArea,
												value: stepEdit.value,
												maxRows: 10,
												disabled: syncing,
												onValueChange: (value) => setStepEdit({
													index: i,
													value
												}),
												onCommit: () => commitStepEdit(i),
												onCancel: () => setStepEdit(null)
											}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: `${TaskPanel_module_css_default.stepContent}${step.status === "completed" ? ` ${TaskPanel_module_css_default.stepContentDone}` : ""}${step.status === "in_progress" ? ` ${TaskPanel_module_css_default.stepContentRun}` : ""}${isBound ? ` ${TaskPanel_module_css_default.stepEditable}` : ""}`,
												title: isBound && showHints ? t("step.edit-hint") : void 0,
												onDoubleClick: (e) => {
													e.stopPropagation();
													if (isBound && !syncing) setStepEdit({
														index: i,
														value: String(step.content ?? "")
													});
												},
												children: step.content
											})]
										}, i);
									})
								}), dragState && dragState.dragging && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: TaskPanel_module_css_default.dragGhost,
									style: {
										left: dragState.clientX + 12,
										top: dragState.clientY - 20
									},
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: TaskPanel_module_css_default.dragGhostCard,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: TaskPanel_module_css_default.dragGhostContent,
											children: dragState.stepContent
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: TaskPanel_module_css_default.dragGhostClose,
											style: { pointerEvents: "auto" },
											onClick: (e) => {
												e.stopPropagation();
												cancelDrag();
											},
											title: showHints ? t("drag.cancel") : void 0,
											"aria-label": t("drag.cancel"),
											children: "×"
										})]
									})
								})] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: TaskPanel_module_css_default.muted,
									children: t("panel.empty-desc")
								})]
							}),
							showFilesSection && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: TaskPanel_module_css_default.section,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: TaskPanel_module_css_default.sectionLabel,
									children: [t("task.files"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: TaskPanel_module_css_default.sectionCount,
										children: task.files.length
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("ul", {
									className: TaskPanel_module_css_default.filesList,
									children: [task.files.slice(0, 12).map((file, i) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
										className: TaskPanel_module_css_default.fileRow,
										onClick: () => navigator.clipboard?.writeText(file.path),
										title: showHints ? `${t("file.copy")}: ${file.path}${file.line ? `:${file.line}` : ""}` : void 0,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: TaskPanel_module_css_default.fileDot }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: TaskPanel_module_css_default.filePath,
												children: file.path
											}),
											file.line && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: TaskPanel_module_css_default.fileLine,
												children: [":", file.line]
											})
										]
									}) }, i)), (task.files?.length ?? 0) > 12 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
										className: TaskPanel_module_css_default.muted,
										children: [
											"… total ",
											task.files.length,
											" pieces"
										]
									})]
								})]
							}),
							onInsightAction && showInsightsSection && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: TaskPanel_module_css_default.section,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: TaskPanel_module_css_default.sectionLabel,
									children: [t("mem.section-label"), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: TaskPanel_module_css_default.sectionCount,
										children: insights.length
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("ul", {
									className: TaskPanel_module_css_default.memList,
									children: insights.map((ins) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("li", {
										className: TaskPanel_module_css_default.memRow,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: TaskPanel_module_css_default.memTitle,
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: TaskPanel_module_css_default.kindBadge,
													children: insightKindLabel(ins.kind, t)
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: ins.title || ins.id }),
												ins.draft && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: `${TaskPanel_module_css_default.badge} ${TaskPanel_module_css_default.badgeDraft}`,
													children: t("mem.draft")
												})
											]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: TaskPanel_module_css_default.memActs,
											children: [
												ins.draft && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
													variant: "outline",
													size: "sm",
													disabled: syncing,
													onClick: () => onInsightAction("confirm", ins.id),
													children: t("mem.confirm")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
													variant: "outline",
													size: "sm",
													disabled: syncing,
													onClick: () => onInsightAction("promote", ins.id),
													children: t("mem.promote")
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
													variant: "outline",
													size: "sm",
													disabled: syncing,
													onClick: () => onInsightAction("delete", ins.id),
													children: t("mem.delete")
												})
											]
										})]
									}, ins.id))
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: TaskPanel_module_css_default.cardFooter,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "outline",
										size: "sm",
										disabled: isBound || syncing,
										onClick: onSwitch,
										children: t("task.switch")
									}),
									isBound && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "outline",
										size: "sm",
										disabled: syncing,
										onClick: onUnbind,
										title: showHints ? t("task.unbind") : void 0,
										children: t("task.unbind")
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
										variant: "outline",
										size: "sm",
										disabled: syncing,
										onClick: onArchive,
										children: t("task.archive")
									})
								]
							})
						]
					})
				]
			});
		}
		// src/util/insight-fields.js
		/**
		* each kind Of「solveanswer」field（writeside / ColumnTablesummarysideOfuniqueonecopyMap）。
		*
		* bycome：panelput textarea OfbodyCommittowhichitemsfield（MemoryView.submitNew）、edittimefromwhichitemsfield
		* prefill（MemoryView.rowToForm）、memoryColumnTableOfcombinebecomesummarytakewhichitemsfieldwhenbody（insight-actions.insSummary）
		* originallyeachwriteonecopy if/else chain，threeplacemustpairsame kind pointtowardsamefield，copyleakoneplacethenis"editafterbodymovedonehome"。
		* Mapbasis KIND_CONTENT Ofconfigpair：eachkind kind is [symptomstate, solveanswer]，solveanswerimmediatelybody；
		* procedure Ofbodyis steps（noneSinglefieldbody），unknown kind falltothroughuse body。
		*
		* queryTableuse `Object.hasOwn` andnot `map[kind] || 'body'`：kind isexternalcomeCharsstring（dirty JSON / manualchange
		* store），`__proto__` / `constructor` willhitPrototypebecomemember，Returnfuncnumberthennotfieldnamedone。
		*/
		const BODY_FIELD = {
			lesson: "fix",
			decision: "reason",
			experience: "solution"
		};
		/**
		* kind → bodyplaceinfieldname。
		* @param {unknown} kind - memoryItemsitemOf kind（maybemissing/dirtyValue）。
		* @returns {'fix'|'reason'|'solution'|'body'} fieldname；procedure Andunknown kind allis `body`。
		*/
		function bodyFieldOf(kind) {
			return typeof kind === "string" && Object.hasOwn(BODY_FIELD, kind) ? BODY_FIELD[kind] : "body";
		}
		/** AndbodyconfigpairOf「symptomstate」field：newbuildItemsitemtimeusetitlemirrorlikeit（KIND_CONTENT Ofotheronehalf）。 */
		const TITLE_FIELD = {
			lesson: "pattern",
			decision: "choice",
			experience: "problem"
		};
		/**
		* kind → newbuildtimeusetitlemirrorlikeOffieldname。
		* @param {unknown} kind - memoryItemsitemOf kind（maybemissing/dirtyValue）。
		* @returns {'pattern'|'choice'|'problem'|null} fieldname；procedure Andunknown kind nonepairshouldfield。
		*/
		function titleFieldOf(kind) {
			return typeof kind === "string" && Object.hasOwn(TITLE_FIELD, kind) ? TITLE_FIELD[kind] : null;
		}
		// src/client/paging.js
		/** pretakementionbeforeamount：sentinelintoenterviewport**downside 600px** thenStarttakedownonepage，Datainrollultimatelyofbeforetopos。 */
		const PREFETCH_MARGIN = "600px 0px";
		/**
		* concatonepageOfRequestCommandRow：DatachannelisCommandtextthis，protocolonlyinthisInconcatOnce。
		* @param {string} scope - `task` | `project` | `global`。
		* @param {number} offset - startbegindownmark。
		* @param {number} limit - thispageItemsnumber。
		* @returns {string} candirectlyhand overgive remote.commands.execute OfCommandRow。
		*/
		function insightListLine(scope, offset, limit) {
			return `/tasks insight list ${scope} ${offset} ${limit}`;
		}
		/**
		* traceaddonepageand**by id dedup**。dedupisRequiredOf：prefixreplay（See MemoryView.loadPrefix）AndConcurrency
		* Refreshallcancanletsame id outpresenttwotimes，repeatrepeatRowwithrepeatrepeatbybutton，pointerroronetheniserrordelete。
		* @param {ReadonlyArray<{id?: string}>} prev - alreadyrenderItemsitem。
		* @param {ReadonlyArray<{id?: string}>} page - newtoOfonepage。
		* @returns {Array} traceaddafterOfnumberGroup；Nonenewincreasetime**originalsampleReturn** prev（avoidNonemeaningOfrepeatrender）。
		*/
		function appendUnique(prev, page) {
			if (!Array.isArray(page) || page.length === 0) return prev;
			const seen = new Set(prev.map((row) => row && row.id));
			const fresh = page.filter((row) => row && !seen.has(row.id));
			if (fresh.length === 0) return prev;
			return [...prev, ...fresh];
		}
		/**
		* putHostpayloadreturnonebecomewindowportState，compatiblecontainthreekindform：newHostdividepage（have `total` + `nextOffset`）、newHostnot 
		* dividepage（omit limit，`nextOffset === null`）、oldHost/old bundle（Twofieldallnone → viewforOncegivefull）。
		* @param {any} data - alreadyParseOf JSON payload。
		* @param {number} fallbackOffset - RequesttimeOf offset（payloadno give offset timeuseit）。
		* @returns {{items: any[], total: number, offset: number, nextOffset: number|null}} normalizewindowport。
		*/
		function normalizeWindow(data, fallbackOffset = 0) {
			const items = Array.isArray(data && data.items) ? data.items : [];
			const rawTotal = data && typeof data.total === "number" ? data.total : data && typeof data.count === "number" ? data.count : items.length;
			const total = Number.isFinite(rawTotal) && rawTotal >= 0 ? rawTotal : items.length;
			const offset = data && Number.isFinite(data.offset) ? data.offset : fallbackOffset;
			const next = data && data.nextOffset;
			return {
				items,
				total,
				offset,
				nextOffset: typeof next === "number" && Number.isFinite(next) && next >= 0 ? next : null
			};
		}
		/**
		* pagefoottextcaseuseOf"alreadydisplay N / totalnumber"。
		* @param {number} loaded - alreadyrenderItemsnumber。
		* @param {number} total - Serviceendtotalnumber。
		* @returns {{loaded: number, total: number}} normalizeafterOfcalculatenumber（total not willsmallat loaded）。
		*/
		function progressCounts(loaded, total) {
			const l = Number.isFinite(loaded) && loaded > 0 ? Math.floor(loaded) : 0;
			return {
				loaded: l,
				total: Math.max(l, Number.isFinite(total) && total > 0 ? Math.floor(total) : 0)
			};
		}
		/**
		* Requestgate：coordinatefirst screen / traceadd / Actionafterreplaythisfewclass**willrepeatstack**OfRequest。twothings mustdivideopen：
		*   - **passphaseResponsediscard**（relyseqnumber + workusedomainjudge）；
		*   - **newRequestaccording tosend**（onlysameone key positiveinflytimeonlydedup，avoidsentinelconnectcontinueTriggerrepeatrepeattakesamepage）。
		* use"haveinpathRequestthendirectly return"Oflayouterguardwillletcut scope timenewRequestbydiscarddrop、passphaseResponsealsobyworkusedomainCheck
		* discarddrop → newColumnTableforeveremptywhite。
		* @returns {{begin: Function, end: Function, isStale: Function}} gate。
		*/
		function createRequestGate() {
			let seq = 0;
			let inflightKey = null;
			return {
				/**
				* applypleasesendstartOnceRequest。
				* @param {string} key - Requestidentity（scope|offset|limit|append）。
				* @returns {number|false} thatRequestOfseqnumber；same key alreadyinflytimeReturn false（dedup）。
				*/
				begin(key) {
					if (inflightKey === key) return false;
					inflightKey = key;
					seq += 1;
					return seq;
				},
				/**
				* RequestEnd。
				* @param {string} key - Requestidentity。
				* @param {number} ticket - begin ReturnOfseqnumber。
				* @returns {boolean} itisnostillismostafterOnceRequest（decideLoadmarklogthatnot thatreturnfall）。
				*/
				end(key, ticket) {
					if (inflightKey === key) inflightKey = null;
					return ticket === seq;
				},
				/**
				* thatResponseisnoalreadypassphase。
				* @param {number} ticket - sendouttimeOfseqnumber。
				* @param {string} requestedScope - sendouttimeOfworkusedomain。
				* @param {string} currentScope - currentworkusedomain。
				* @returns {boolean} true=mustwholecopydiscard。
				*/
				isStale(ticket, requestedScope, currentScope) {
					return ticket !== seq || requestedScope !== currentScope;
				}
			};
		}
		// src/client/MemoryView.tsx
		/**
		* Memory View — memory three scopesColumnTable（Task draft / Project / Global）
		* DatachannelAndTaskpanelConsistent：remote.commands.execute Execute `/tasks insight …`，take JSON payload。
		* Action：confirm(draftaudit) / promote(towarduppromote) / demote(towarddownDowngrade，need bindTask) / archive / restore / delete
		*
		* ColumnTableis**increaseamountLoad**Of：first screenonlytake PAGE_SIZE Items，rollultimatelybefore 600px pretakedownonepagetraceadd。
		* dividepageOfdecision logicin ./paging.js（Pure function, unit testable），thisComponentonlyputitconnecttorenderup。
		*/
		/**
		* cutpageCache：Task/itemitem/GlobalthreepageinsameonepanelIncomereturncuttime，30 secondinnerdirectlyrepeatuseuponecopyColumnTable，
		* not againsend /tasks insight list。HosteachtimesCommandallwillinSessionInkeepone command node，
		* and"cutreturnjustonlythatpage"andnot needneedreproveclearDatano change；ActionafterOf reloadWindow willUpgradeCache。
		*/
		const INSIGHT_CACHE_TTL_MS = 3e4;
		const INSIGHT_CACHE_MAX = 12;
		const insightCache = /* @__PURE__ */ new Map();
		function insightCacheKey(sessionId, scope, root, boundTaskId) {
			return `${sessionId || ""}|${root || ""}|${scope}|${boundTaskId || ""}`;
		}
		function readInsightCache(sessionId, scope, root, boundTaskId) {
			const key = insightCacheKey(sessionId, scope, root, boundTaskId);
			const hit = insightCache.get(key);
			if (!hit) return null;
			if (Date.now() - hit.at > INSIGHT_CACHE_TTL_MS) {
				insightCache.delete(key);
				return null;
			}
			return hit;
		}
		/** Actionwillcross scope changechangeColumnTable：wholecopyinvalidthis session/root OfCache，Otherwiseitemmarkpage 30s innerstilldisplayoldColumnTable。 */
		function invalidateInsightCache(sessionId, root) {
			const prefix = `${sessionId || ""}|${root || ""}|`;
			for (const key of [...insightCache.keys()]) if (key.startsWith(prefix)) insightCache.delete(key);
		}
		function writeInsightCache(sessionId, scope, root, boundTaskId, rows, total, nextOffset) {
			const key = insightCacheKey(sessionId, scope, root, boundTaskId);
			insightCache.delete(key);
			insightCache.set(key, {
				rows,
				total,
				nextOffset,
				at: Date.now()
			});
			while (insightCache.size > INSIGHT_CACHE_MAX) {
				const oldest = insightCache.keys().next().value;
				if (oldest === void 0) break;
				insightCache.delete(oldest);
			}
		}
		function parseInsightPayloadText(text) {
			if (!text) return null;
			let jsonBlock = null;
			const fenced = text.match(/```(?:json)?\s*\n([\s\S]*?)\n```/);
			if (fenced) jsonBlock = fenced[1];
			else {
				const lastBrace = text.lastIndexOf("{");
				if (lastBrace !== -1) jsonBlock = text.slice(lastBrace);
			}
			if (!jsonBlock) return null;
			try {
				const data = JSON.parse(jsonBlock);
				if (!Array.isArray(data.items)) return null;
				const w = normalizeWindow(data, 0);
				return {
					scope: data.scope ?? "project",
					count: w.total,
					total: w.total,
					offset: w.offset,
					nextOffset: w.nextOffset,
					items: w.items
				};
			} catch {
				return null;
			}
		}
		function MemoryView({ ctx, sessionId, scope, root, boundTaskId, showHints, t }) {
			const [rows, setRows] = (0, react.useState)([]);
			const [total, setTotal] = (0, react.useState)(0);
			const totalRef = (0, react.useRef)(0);
			const [nextOffset, setNextOffset] = (0, react.useState)(null);
			const [error, setError] = (0, react.useState)(null);
			const [loading, setLoading] = (0, react.useState)(false);
			const [loadingMore, setLoadingMore] = (0, react.useState)(false);
			const failedPageRef = (0, react.useRef)(null);
			const [showSpinner, setShowSpinner] = (0, react.useState)(false);
			const [busy, setBusy] = (0, react.useState)(false);
			const [showNew, setShowNew] = (0, react.useState)(false);
			const [editingId, setEditingId] = (0, react.useState)(null);
			const [form, setForm] = (0, react.useState)({
				title: "",
				kind: "lesson",
				body: "",
				steps: "",
				trigger: ""
			});
			const [savedTip, setSavedTip] = (0, react.useState)(null);
			const scrollRef = (0, react.useRef)(null);
			const sentinelRef = (0, react.useRef)(null);
			const runLine = (0, react.useCallback)(async (line) => {
				const result = await invokeCommand(ctx, sessionId, line);
				return result.ok ? {
					ok: true,
					text: result.text
				} : {
					ok: false,
					text: result.error || "command failed"
				};
			}, [ctx, sessionId]);
			const gateRef = (0, react.useRef)(null);
			if (gateRef.current === null) gateRef.current = createRequestGate();
			const scopeRef = (0, react.useRef)(scope);
			(0, react.useEffect)(() => {
				scopeRef.current = scope;
			}, [scope]);
			(0, react.useEffect)(() => {
				setShowNew(false);
				setEditingId(null);
				setForm({
					title: "",
					kind: "lesson",
					body: "",
					steps: "",
					trigger: ""
				});
				setSavedTip(null);
			}, [
				scope,
				sessionId,
				root
			]);
			/**
			* takeonepageandfalltoStateIn。
			* @param offset startbegindownmark。
			* @param limit thispageItemsnumber。
			* @param append true=traceaddtoalreadyrenderColumnTable；false=Replacebecomethispage（first screenOrprefixreplay）。
			* @param opts.prefix prefixreplaytimeignore total changetransform（bycallsideconnectcontinuetakepagestraighttoitemmarkItemsnumber）。
			* @returns thispageItemsnumberAnddownonepage offset；Requestbytakegeneration/Failtimefor null。
			*/
			const load = (0, react.useCallback)(async (offset, limit, append, opts = {}) => {
				if (!sessionId) {
					setRows([]);
					setTotal(0);
					setNextOffset(null);
					setError(null);
					setLoading(false);
					failedPageRef.current = null;
					return null;
				}
				const requestedScope = scopeRef.current;
				const key = `${requestedScope}|${offset}|${limit}|${append}`;
				const ticket = gateRef.current.begin(key);
				if (ticket === false) return null;
				if (!append) setLoading(true);
				setLoadingMore(append);
				setError(null);
				const spinner = window.setTimeout(() => setShowSpinner(true), 150);
				try {
					const res = await runLine(insightListLine(requestedScope, offset, limit));
					if (gateRef.current.isStale(ticket, requestedScope, scopeRef.current)) return null;
					if (!res.ok) {
						failedPageRef.current = {
							offset,
							append
						};
						setError(res.text);
						return null;
					}
					const parsed = parseInsightPayloadText(res.text);
					if (!parsed) {
						failedPageRef.current = {
							offset,
							append
						};
						setError("unparsable payload");
						return null;
					}
					if (append && !opts.prefix && parsed.total !== totalRef.current) {
						totalRef.current = parsed.total;
						loadRef.current(0, 30, false);
						return null;
					}
					failedPageRef.current = null;
					totalRef.current = parsed.total;
					setRows((prev) => {
						const next = append ? appendUnique(prev, parsed.items) : parsed.items;
						writeInsightCache(sessionId, requestedScope, root, boundTaskId, next, parsed.total, parsed.nextOffset);
						return next;
					});
					setTotal(parsed.total);
					setNextOffset(parsed.nextOffset);
					return {
						count: parsed.items.length,
						nextOffset: parsed.nextOffset
					};
				} finally {
					window.clearTimeout(spinner);
					if (gateRef.current.end(key, ticket)) {
						setShowSpinner(false);
						setLoading(false);
						setLoadingMore(false);
					}
				}
			}, [
				runLine,
				sessionId,
				root,
				boundTaskId
			]);
			const loadRef = (0, react.useRef)(load);
			(0, react.useEffect)(() => {
				loadRef.current = load;
			}, [load]);
			(0, react.useEffect)(() => {
				setRows([]);
				setTotal(0);
				totalRef.current = 0;
				setNextOffset(null);
				setError(null);
				failedPageRef.current = null;
				if (!sessionId) return;
				const cached = readInsightCache(sessionId, scope, root, boundTaskId);
				if (cached) {
					const gate = gateRef.current;
					const key = `cache|${scope}|${root || ""}|${boundTaskId || ""}`;
					const ticket = gate.begin(key);
					if (ticket !== false) gate.end(key, ticket);
					setRows(cached.rows);
					setTotal(cached.total);
					totalRef.current = cached.total;
					setNextOffset(cached.nextOffset);
					setLoading(false);
					setLoadingMore(false);
					setShowSpinner(false);
					return;
				}
				loadRef.current(0, 30, false);
			}, [
				scope,
				sessionId,
				root,
				boundTaskId
			]);
			(0, react.useEffect)(() => {
				if (nextOffset === null || typeof IntersectionObserver === "undefined") return;
				const sentinel = sentinelRef.current;
				if (!sentinel) return;
				const observer = new IntersectionObserver((entries) => {
					if (entries.some((e) => e.isIntersecting)) loadRef.current(nextOffset, 30, true);
				}, {
					root: scrollRef.current ?? null,
					rootMargin: PREFETCH_MARGIN
				});
				observer.observe(sentinel);
				return () => observer.disconnect();
			}, [nextOffset, rows.length]);
			/**
			* Reload**alreadyLoadOfwholeitemsprefix**（notrepeatsetbecomenthonepage）：ActionafterUserOfpositionnot thatskipreturntoppart。
			* HostSinglepageuplimitis HOST_PAGE_MAX，exceedittimemustconnectcontinuepullmultiplepage，OtherwiseOnceActionwillput 500 Items
			* alreadyLoadColumnTablescreenshotreturn 200 Items（old implementationsayOf“remainderdownby nextOffset traceadd”，
			* butReplacestyleLoadnot willselfmovetraceadd）。
			*/
			const loadPrefix = (0, react.useCallback)(async (desired) => {
				const target = Math.max(30, desired || 0);
				let offset = 0;
				let loaded = 0;
				for (let guard = 0; guard < 100 && loaded < target; guard++) {
					const win = await loadRef.current(offset, Math.min(200, target - loaded), offset !== 0, { prefix: true });
					if (!win) break;
					loaded += win.count;
					if (win.nextOffset === null) break;
					offset = win.nextOffset;
				}
			}, []);
			const reloadWindow = (0, react.useCallback)(async () => {
				await loadPrefix(rows.length);
			}, [loadPrefix, rows.length]);
			const act = async (action, id) => {
				if (busy) return;
				setBusy(true);
				setError(null);
				try {
					const line = `/tasks insight ${action} ${scope} ${id}${action === "demote" && scope === "project" && boundTaskId ? ` ${boundTaskId}` : ""}`;
					const res = await runLine(line);
					if (!res.ok) setError(res.text);
					else {
						invalidateInsightCache(sessionId, root);
						await reloadWindow();
					}
				} finally {
					setBusy(false);
				}
			};
			const rowToForm = (row) => {
				const main = row.kind === "procedure" ? "" : row[bodyFieldOf(row.kind)];
				const body = main && main !== row.title ? main : "";
				return {
					title: row.title || "",
					kind: row.kind || "lesson",
					body,
					steps: Array.isArray(row.steps) ? row.steps.join("\n") : "",
					trigger: (row.trigger?.keywords || []).join(",")
				};
			};
			const startEdit = (row) => {
				setEditingId(row.id);
				setForm(rowToForm(row));
				setShowNew(true);
				setError(null);
			};
			const closeForm = () => {
				setShowNew(false);
				setEditingId(null);
				setForm({
					title: "",
					kind: "lesson",
					body: "",
					steps: "",
					trigger: ""
				});
			};
			const changeKind = (next) => {
				setForm((prev) => {
					if (prev.kind === next) return prev;
					const fromProc = prev.kind === "procedure";
					const toProc = next === "procedure";
					let body = prev.body;
					let steps = prev.steps;
					if (fromProc && !toProc && !body && steps.trim()) body = steps.trim();
					if (toProc && !fromProc && !steps.trim() && body.trim()) steps = body.trim();
					return {
						...prev,
						kind: next,
						body,
						steps
					};
				});
			};
			const submitNew = async () => {
				if (scope === "task" && !editingId) return;
				if (busy) return;
				const title = form.title.trim();
				if (!title) return;
				setBusy(true);
				setError(null);
				try {
					const fields = {
						title,
						kind: form.kind
					};
					if (!editingId) {
						const titleField = titleFieldOf(form.kind);
						if (titleField) fields[titleField] = title;
					}
					if (form.kind !== "procedure" && (editingId || form.body.trim())) fields[bodyFieldOf(form.kind)] = form.body.trim();
					const editingRow = editingId ? rows.find((r) => r.id === editingId) : null;
					const stepsTruncated = Boolean(editingId && (editingRow?.stepsTotal ?? 0) > 50);
					if (form.kind === "procedure" && (editingId || form.steps.trim()) && !stepsTruncated) fields.steps = form.steps.split("\n").map((s) => s.trim()).filter(Boolean);
					if (form.kind === "procedure" && (editingId || form.trigger.trim())) fields.trigger = { keywords: form.trigger.split(/[,，]/).map((s) => s.trim()).filter(Boolean) };
					const line = editingId ? `/tasks insight edit ${scope} ${editingId} ${JSON.stringify(fields)}` : `/tasks insight save ${scope} ${JSON.stringify(fields)}`;
					const res = await runLine(line);
					if (!res.ok) setError(res.text);
					else {
						setSavedTip(t("mem.saved"));
						closeForm();
						window.setTimeout(() => setSavedTip(null), 2500);
						invalidateInsightCache(sessionId, root);
						await reloadWindow();
					}
				} finally {
					setBusy(false);
				}
			};
			const items = rows;
			const progress = progressCounts(items.length, total);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: TaskPanel_module_css_default.memoryPane,
				ref: scrollRef,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: TaskPanel_module_css_default.memToolbar,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: TaskPanel_module_css_default.memCount,
							children: [scope === "task" ? t("mem.scope.task") : scope === "global" ? t("mem.scope.global") : t("mem.scope.project"), total > 0 ? ` · ${total}` : ""]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: TaskPanel_module_css_default.memToolbarActs,
							children: [
								savedTip && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: TaskPanel_module_css_default.badge,
									children: savedTip
								}),
								scope !== "task" && !showNew && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "outline",
									size: "sm",
									disabled: busy,
									onClick: () => {
										setShowNew(true);
										setEditingId(null);
										setError(null);
									},
									children: t("mem.new")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "outline",
									size: "sm",
									onClick: () => void reloadWindow(),
									disabled: loading,
									title: showHints ? t("panel.refresh") : void 0,
									"aria-label": t("panel.refresh"),
									children: "↻"
								})
							]
						})]
					}),
					showNew && scope !== "task" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: TaskPanel_module_css_default.memNew,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: TaskPanel_module_css_default.stepInput,
								placeholder: t("mem.f.title"),
								value: form.title,
								onChange: (e) => setForm({
									...form,
									title: e.target.value
								}),
								autoFocus: true
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: TaskPanel_module_css_default.memNewRow,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: TaskPanel_module_css_default.memLabel,
									children: [t("mem.f.kind"), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("select", {
										className: TaskPanel_module_css_default.stepInput,
										value: form.kind,
										onChange: (e) => changeKind(e.target.value),
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "lesson",
												children: "lesson"
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "decision",
												children: "decision"
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "procedure",
												children: "procedure"
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("option", {
												value: "experience",
												children: "experience"
											})
										]
									})]
								})
							}),
							form.kind !== "procedure" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
								className: TaskPanel_module_css_default.stepInput,
								placeholder: t("mem.f.body"),
								rows: 2,
								value: form.body,
								onChange: (e) => setForm({
									...form,
									body: e.target.value
								})
							}),
							form.kind === "procedure" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("textarea", {
								className: TaskPanel_module_css_default.stepInput,
								placeholder: t("mem.f.steps"),
								rows: 3,
								value: form.steps,
								onChange: (e) => setForm({
									...form,
									steps: e.target.value
								})
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: TaskPanel_module_css_default.stepInput,
								placeholder: t("mem.f.trigger"),
								value: form.trigger,
								onChange: (e) => setForm({
									...form,
									trigger: e.target.value
								})
							})] }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: TaskPanel_module_css_default.memActs,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "outline",
									size: "sm",
									disabled: busy || !form.title.trim(),
									onClick: () => void submitNew(),
									children: t("mem.save")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "outline",
									size: "sm",
									onClick: closeForm,
									children: t("mem.cancel")
								})]
							})
						]
					}),
					error && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: TaskPanel_module_css_default.notice,
						children: [
							t("mem.error"),
							": ",
							error,
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "outline",
								size: "sm",
								disabled: loading || loadingMore,
								onClick: () => {
									const failed = failedPageRef.current;
									if (failed) loadRef.current(failed.offset, 30, failed.append);
									else reloadWindow();
								},
								children: t("mem.retry")
							})
						]
					}),
					loading && !items.length && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: TaskPanel_module_css_default.muted,
						children: t("mem.loading")
					}),
					!loading && !error && items.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: TaskPanel_module_css_default.muted,
						children: t("mem.empty")
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: TaskPanel_module_css_default.memList,
						children: [items.map((row) => {
							const canDemoteToTask = scope === "project" && !!boundTaskId;
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: `${TaskPanel_module_css_default.memRow}${row.archived ? ` ${TaskPanel_module_css_default.memRowArchived}` : ""}`,
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: TaskPanel_module_css_default.memRowMain,
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: TaskPanel_module_css_default.memTitle,
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: TaskPanel_module_css_default.kindBadge,
												children: insightKindLabel(row.kind, t)
											}), row.title || row.body]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
											className: TaskPanel_module_css_default.memMeta,
											children: [
												row.draft && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: `${TaskPanel_module_css_default.badge} ${TaskPanel_module_css_default.badgeDraft}`,
													children: t("mem.draft")
												}),
												row.archived && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: `${TaskPanel_module_css_default.badge} ${TaskPanel_module_css_default.badgeArchived}`,
													children: t("mem.archived")
												}),
												row.taskTitle && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: TaskPanel_module_css_default.badge,
													children: ["@", row.taskTitle]
												}),
												row.members !== void 0 && row.members > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: TaskPanel_module_css_default.badge,
													children: ["×", row.members]
												}),
												row.confidence != null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: TaskPanel_module_css_default.badge,
													children: [Math.round(row.confidence * 100), "%"]
												}),
												row.trigger && row.trigger.keywords.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: TaskPanel_module_css_default.badge,
													children: ["⚡", row.trigger.keywords.slice(0, 2).join(",")]
												})
											]
										})]
									}),
									row.body && row.body !== row.title && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: TaskPanel_module_css_default.memBody,
										children: String(row.body).slice(0, 160)
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: TaskPanel_module_css_default.memActs,
										children: [
											scope !== "task" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
												variant: "outline",
												size: "sm",
												disabled: busy,
												onClick: () => startEdit(row),
												children: t("mem.edit")
											}),
											scope === "task" && !row.archived && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [row.draft && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
												variant: "outline",
												size: "sm",
												disabled: busy,
												onClick: () => void act("confirm", row.id),
												children: t("mem.confirm")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
												variant: "outline",
												size: "sm",
												disabled: busy,
												onClick: () => void act("promote", row.id),
												children: t("mem.promote")
											})] }),
											scope === "project" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
												variant: "outline",
												size: "sm",
												disabled: busy,
												onClick: () => void act("promote", row.id),
												children: t("mem.promote")
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
												variant: "outline",
												size: "sm",
												disabled: busy || !canDemoteToTask,
												title: showHints && !canDemoteToTask ? t("mem.needs-bound") : void 0,
												onClick: () => void act("demote", row.id),
												children: t("mem.demote")
											})] }),
											scope === "global" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
												variant: "outline",
												size: "sm",
												disabled: busy,
												onClick: () => void act("demote", row.id),
												children: t("mem.demote")
											}),
											row.archived ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
												variant: "outline",
												size: "sm",
												disabled: busy,
												onClick: () => void act("restore", row.id),
												children: t("mem.restore")
											}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
												variant: "outline",
												size: "sm",
												disabled: busy,
												onClick: () => void act("archive", row.id),
												children: t("mem.archive")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
												variant: "outline",
												size: "sm",
												disabled: busy,
												onClick: () => void act("delete", row.id),
												children: t("mem.delete")
											})
										]
									})
								]
							}, row.id);
						}), items.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: TaskPanel_module_css_default.memFooter,
							children: [
								nextOffset !== null && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									ref: sentinelRef,
									className: TaskPanel_module_css_default.memSentinel,
									"aria-hidden": "true"
								}),
								nextOffset !== null && typeof IntersectionObserver === "undefined" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "outline",
									size: "sm",
									disabled: loadingMore,
									onClick: () => void loadRef.current(nextOffset, 30, true),
									children: t("mem.loadMore")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: TaskPanel_module_css_default.muted,
									children: [progress.loaded < progress.total ? t("mem.progress", {
										loaded: progress.loaded,
										total: progress.total
									}) : t("mem.allLoaded", { total: progress.total }), showSpinner && loadingMore ? ` · ${t("mem.loadingMore")}` : ""]
								})
							]
						})]
					})
				]
			});
		}
		/**
		* againputonebatchafterrendertonthfewsheet。
		* @param {number} current - currentrenderuplimit。
		* @param {number} total - currentactiveTasktotalnumber。
		* @param {number} [step] - per batchsheetnumber，Default TASK_PAGE_SIZE。
		* @returns {number} newOfrenderuplimit：not exceed total，neithercompare current small（illegalioenterby 0 startcalculate）。
		*/
		function nextTaskCount(current, total, step = 12) {
			const t = Number.isFinite(total) && total > 0 ? Math.floor(total) : 0;
			if (t === 0) return 0;
			const s = Number.isFinite(step) && step > 0 ? Math.floor(step) : 12;
			return Math.min(t, (Number.isFinite(current) && current > 0 ? Math.floor(current) : 0) + s);
		}
		// src/client/session-id.js
		/**
		* SessionColumnTablesnapshot → currentSession id（HostVersioncompat layer）。
		*
		* snapshot structureHostchangedOnce，oldwritemethodonlyrecognizenthonekind：
		*   - dsh ≤0.1.6：`{ current?: id, items: [{ sessionId, blank }] }`
		*   - dsh 0.1.7+：`{ ids: id[], byId: Record<id, SessionSummary>, phase, projectionsBySession }`
		*     —— `current` And `items` **allNot existdone**。
		*
		* afterresultone（forever null）：0.1.7 up `snap.current` and `snap.items` allis undefined → oldgenerationcodeforever
		* Return null → paneldisplay「stillnoneSession」、memoryViewreport `SyncFail: no session / commands service`。
		* and**TaskViewrenderOfis task-data-store InOfCachesnapshot**，lookstartcomestillnormal，placewiththisfailure verycontaineasyby
		* errorreadbecome"Dataformatstyle/oldVersioncompatiblecontain"problem。
		*
		* afterresulttwo（Does not followcutreplace）：light"takeonenon null Of id"not enough —— fallbacktakeOfisHostColumnTableInnthonenon blank Of
		* Session，it**not withUsercutreplacepairwordsandchangetransform**，panelwillonestraightstopinsameoneSession（fromanddisplayerroritemitemOfTask）。
		* 0.1.7 judge"currentSession"Ofpositivestylebasisis `SessionSummary.retainedBy.mainView > 0`：
		* mainViewpositivein retain OfthatitemsthenisUserpositiveinlookOfthatitems（nthonesidesamemodelcriteria，See ui-layout/DocumentTitle.tsx
		* And ui-session）。itthenin**ColumnTablesnapshotOf byId Rowup**，and retain calculatenumberchangetransformwill `list.set(...)` reRelease
		* snapshot（session-controller/.../sessions/service.ts Of publishRetention），placewithSubscribe
		* `ctx.sessions.list` OfComponentwillincutreplaceSessiontimeselfmoverepeatrender —— thisItemsmustgosnapshotinnerfield，cannototheropen
		* `retainInfo()` Subscribe，Otherwisecutreplacenot willTriggerrepeatrender。
		*
		* MeasuredshapeSee `packages/api/session-controller/src/client/sessions/service.ts` Of
		* `SessionListState` / `SessionSummary`。
		*/
		/** positivenumberonlycalculateholdhave（retain calculatenumbermissing/0/negativeonerulewhennone）。 */
		function heldCount(value) {
			return typeof value === "number" && value > 0 ? value : 0;
		}
		/** fromoneRow summary extractoutthisModulecloseheartOfthreefact。 */
		function rowFacts(row) {
			return {
				blank: row?.blank === true,
				/** mainViewpairthisItemsSessionOf retain calculatenumber；> 0 immediately"Userpositiveinlookit"。 */
				mainView: heldCount(row?.retainedBy?.mainView)
			};
		}
		/**
		* puttwokindsnapshotshapestatisticsonebecome `{ id, blank, mainView }` ColumnTable，orderkeepholdHostgiveOforder。
		* @param {object|undefined|null} snap - `ctx.sessions.list.getSnapshot()`
		* @returns {Array<{id: string, blank: boolean, mainView: number}>} recognizenot outOfshapeReturnemptynumberGroup
		*/
		function sessionRows(snap) {
			if (!snap || typeof snap !== "object") return [];
			if (Array.isArray(snap.items)) return snap.items.map((row) => ({
				id: row?.sessionId,
				...rowFacts(row)
			})).filter((row) => typeof row.id === "string" && row.id !== "");
			const byId = snap.byId && typeof snap.byId === "object" ? snap.byId : null;
			if (Array.isArray(snap.ids)) return snap.ids.map((id) => ({
				id,
				...rowFacts(byId?.[id])
			})).filter((row) => typeof row.id === "string" && row.id !== "");
			if (byId) return Object.keys(byId).map((id) => ({
				id,
				...rowFacts(byId[id])
			})).filter((row) => typeof row.id === "string" && row.id !== "");
			return [];
		}
		/**
		* chooseoutonecanUsed forExecuteCommandOfSession id（immediately"UserpositiveinlookOfthatitems"）。
		*
		* Priority：
		*  1. oldshapeOfExplicit `current`（≤0.1.6 Ofweightprestigefield，keepholdoriginalsemantic）；
		*  2. `retainedBy.mainView > 0` OfSession（0.1.7 Ofweightprestigecriteria，**followwithSessioncutreplace**）；
		*  3. nthonenon blank → nthone（pairtwokindshapealladaptuseOffallback）。
		* @param {object|undefined|null} snap - `ctx.sessions.list.getSnapshot()`
		* @returns {string|null} Session id；takenot reachReturn null（callsideevidencethisdisplay「stillnoneSession」）
		*/
		function pickSessionId(snap) {
			if (!snap || typeof snap !== "object") return null;
			if (typeof snap.current === "string" && snap.current !== "") return snap.current;
			const rows = sessionRows(snap);
			const live = rows.find((row) => row.mainView > 0);
			if (live) return live.id;
			const chosen = rows.find((row) => !row.blank) ?? rows[0];
			return chosen ? chosen.id : null;
		}
		// src/client/TaskPanel.tsx
		/**
		* Task Panel — dsh web `shell.overlay` floatTaskpanel。
		* Container Component：ResponsibleDataget、CommandBridge、Statecoordinate
		* Presentational Componentin TaskComponents.tsx
		*/
		const STATUS_CYCLE = [
			"pending",
			"in_progress",
			"completed"
		];
		const VIEW_CYCLE = PANEL_VIEWS;
		function useSessionId(ctx) {
			const [, force] = (0, react.useState)(0);
			(0, react.useEffect)(() => {
				const list = service(ctx, "sessions")?.list;
				if (!list || typeof list.subscribe !== "function") return;
				return list.subscribe(() => force((n) => n + 1));
			}, [ctx]);
			return pickSessionId(service(ctx, "sessions")?.list?.getSnapshot?.());
		}
		var PanelErrorBoundary = class extends react.Component {
			state = { failed: false };
			static getDerivedStateFromError() {
				return { failed: true };
			}
			componentDidCatch(error) {
				console.warn("[dsh-project-memory] task panel render crashed:", error);
			}
			render() {
				const { t } = this.props;
				if (!this.state.failed) return this.props.children;
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					className: TaskPanel_module_css_default.boundaryFallback,
					onClick: () => this.setState({ failed: false }),
					title: t("title"),
					children: t("panel.retry")
				});
			}
		};
		function TaskPanelEntry({ ctx }) {
			const t = translatorFor(ctx);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PanelErrorBoundary, {
				t,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TaskPanelView, { ctx })
			});
		}
		function TaskPanelView({ ctx }) {
			const t = translatorFor(ctx);
			const data = useTaskData();
			const ui = useTaskUI();
			const degraded = missingServices(ctx);
			const sessionId = useSessionId(ctx);
			const [syncing, setSyncing] = (0, react.useState)(false);
			const syncingRef = (0, react.useRef)(false);
			const pendingRefreshRef = (0, react.useRef)(false);
			const sessionIdRef = (0, react.useRef)(sessionId);
			sessionIdRef.current = sessionId;
			const [syncedAt, setSyncedAt] = (0, react.useState)(0);
			const [syncError, setSyncError] = (0, react.useState)(null);
			const showHints = ui.showHints;
			const dataActions = useTaskDataActions();
			const uiActions = useTaskUIActions();
			const view = ui.view;
			const cycleView = () => {
				const i = VIEW_CYCLE.indexOf(view);
				uiActions.setView(VIEW_CYCLE[(i + 1) % VIEW_CYCLE.length]);
			};
			const viewTitle = view === "task" ? t("panel.title") : view === "global" ? t("view.global") : t("view.project");
			const tasks = Array.isArray(data.tasks) ? data.tasks : [];
			const activeTasks = tasks.filter((task) => !task.archived);
			const boundTask = data.boundTaskId ? tasks.find((task) => task.id === data.boundTaskId) ?? null : null;
			const [shownCount, setShownCount] = (0, react.useState)(12);
			const listRef = (0, react.useRef)(null);
			const sentinelRef = (0, react.useRef)(null);
			const visibleTasks = activeTasks.slice(0, Math.min(shownCount, activeTasks.length));
			const applyPayload = (text, requestSessionId) => {
				if (requestSessionId !== sessionIdRef.current) return false;
				const parsed = parseTaskPayloadText(text);
				if (!parsed) return false;
				dataActions.setTasks({
					tasks: parsed.tasks,
					boundTaskId: parsed.boundId,
					archivedCount: parsed.archived,
					root: parsed.root,
					sessionId
				});
				setSyncedAt(Date.now());
				setSyncError(null);
				return true;
			};
			const runLine = async (line) => {
				const result = await invokeCommand(ctx, sessionId, line);
				if (!result.ok) {
					setSyncError(result.error === "no-channel" ? t("panel.no-channel") : result.error || t("panel.sync-failed"));
					return false;
				}
				return applyPayload(result.text, sessionId);
			};
			const withLock = async (fn) => {
				if (syncingRef.current) return;
				syncingRef.current = true;
				setSyncing(true);
				try {
					await fn();
				} finally {
					syncingRef.current = false;
					setSyncing(false);
					if (pendingRefreshRef.current) {
						pendingRefreshRef.current = false;
						refreshRef.current();
					}
				}
			};
			/**
			* onlytakeData，**not **smoothmanual switch。
			*
			* old implementationinthisInpatchOnce `/tasks switch <boundId>`（Conditionis"new boundId AndMemoryInOfDifferent"），
			* intentisRefreshafterletHost todo followwithbindTask。butthatismultipleremainderOf：HostOf todo clearSingleis
			* `sessionProjections` InOf `todos` Singleelement（by `todo/write` Eventfoldandcome），Restart/replaceTagpage
			* allwillfromSessionlogrebuild，not needneedwhoagainpushOnce；and switch will `session.append('todo/write')`，
			* thus"Openpanel/cutOnceSession"thenwriteOnceSessionhistory（stillsmoothmanualRefreshTaskOf lastActiveAt）。
			* truepositiveOfbindActionallhaveclearsureentry：`select_task`、`/tasks switch`、panel cardOfcutreplacebybutton，
			* itpluraleachwillpushHostclearSingle（adoptStepsToSession），not needneedpatrolcheckstylepatchwrite。
			*/
			const refresh = async () => {
				if (syncingRef.current) {
					pendingRefreshRef.current = true;
					return;
				}
				await withLock(() => runLine("/tasks"));
			};
			const handleAction = async (verb, taskId) => {
				await withLock(() => runLine(`/tasks ${verb} ${taskId}`));
			};
			const handleInsightTask = async (action, id) => {
				await withLock(async () => {
					if (!await runLine(`/tasks insight ${action} task ${id}`)) return;
					invalidateInsightCache(sessionId, data.root ?? null);
					await runLine("/tasks");
				});
			};
			const cycleStatus = (taskId, index) => {
				const task = data.tasks.find((tt) => tt.id === taskId);
				if (!task) return;
				const cur = STATUS_CYCLE.indexOf((task.steps || [])[index]?.status);
				const next = STATUS_CYCLE[(cur + 1) % STATUS_CYCLE.length];
				withLock(() => runLine(`/tasks step ${taskId} ${index} ${next}`));
			};
			const commitStepText = (taskId, index, value) => {
				const task = data.tasks.find((tt) => tt.id === taskId);
				const trimmed = value.trim();
				if (!task) return;
				if ((task.steps || [])[index]?.content === trimmed || !trimmed) return;
				withLock(() => runLine(`/tasks step-text ${taskId} ${index} ${JSON.stringify(trimmed)}`));
			};
			const reorderSteps = (taskId, fromIndex, toIndex) => {
				if (fromIndex === toIndex) return;
				if (!data.tasks.find((tt) => tt.id === taskId)) return;
				withLock(() => runLine(`/tasks step-move ${taskId} ${fromIndex} ${toIndex}`));
			};
			const commitTitle = (taskId, value) => {
				const task = data.tasks.find((tt) => tt.id === taskId);
				const trimmed = value.trim();
				if (!task) return;
				if (task.title === trimmed || !trimmed) return;
				withLock(() => runLine(`/tasks rename ${taskId} ${JSON.stringify(trimmed)}`));
			};
			const expand = () => {
				uiActions.open();
				if (Date.now() - Math.max(data.lastUpdate, syncedAt) > 5e3) refresh();
			};
			const THEMES = [
				"native",
				"glass",
				"brutal",
				"mono"
			];
			const style = THEMES.includes(ui.theme) ? ui.theme : "native";
			const styleLabel = t(`style.${style}`);
			const cycleTheme = () => {
				const i = THEMES.indexOf(style);
				uiActions.setTheme(THEMES[(i + 1) % THEMES.length]);
			};
			const panelRef = (0, react.useRef)(null);
			const drag = (0, react.useRef)(null);
			const [dragPos, setDragPos] = (0, react.useState)(null);
			const dragPosRef = (0, react.useRef)(null);
			const handleDragStart = (e) => {
				if (e.target !== e.currentTarget) return;
				const rect = panelRef.current?.getBoundingClientRect();
				if (!rect) return;
				drag.current = {
					dx: e.clientX - rect.left,
					dy: e.clientY - rect.top
				};
				const onMove = (ev) => {
					if (!drag.current) return;
					const width = panelRef.current?.offsetWidth ?? 380;
					const x = Math.max(8, Math.min(window.innerWidth - width - 8, ev.clientX - drag.current.dx));
					const y = Math.max(8, Math.min(window.innerHeight - 64, ev.clientY - drag.current.dy));
					dragPosRef.current = {
						x,
						y
					};
					setDragPos({
						x,
						y
					});
				};
				const onUp = () => {
					drag.current = null;
					window.removeEventListener("mousemove", onMove);
					window.removeEventListener("mouseup", onUp);
					if (dragPosRef.current) uiActions.setPanelPosition(dragPosRef.current);
					dragPosRef.current = null;
					setDragPos(null);
				};
				window.addEventListener("mousemove", onMove);
				window.addEventListener("mouseup", onUp);
			};
			const refreshRef = (0, react.useRef)(() => {});
			refreshRef.current = () => {
				refresh();
			};
			const syncedSessionRef = (0, react.useRef)(null);
			(0, react.useEffect)(() => {
				if (ui.closed || !sessionId) return;
				if (syncedSessionRef.current !== sessionId) {
					syncedSessionRef.current = sessionId;
					dataActions.reset();
					refreshRef.current();
					return;
				}
				if (Date.now() - Math.max(data.lastUpdate, syncedAt) < 5e3) return;
				refreshRef.current();
			}, [
				ui.closed,
				ui.view,
				sessionId
			]);
			(0, react.useEffect)(() => {
				setShownCount(12);
			}, [sessionId]);
			(0, react.useEffect)(() => {
				if (ui.closed || ui.minimized || view !== "task" || shownCount >= activeTasks.length) return;
				const sentinel = sentinelRef.current;
				if (!sentinel || typeof IntersectionObserver === "undefined") return;
				const observer = new IntersectionObserver((entries) => {
					if (entries.some((e) => e.isIntersecting)) setShownCount((n) => nextTaskCount(n, activeTasks.length));
				}, {
					root: listRef.current ?? null,
					rootMargin: "0px"
				});
				observer.observe(sentinel);
				return () => observer.disconnect();
			}, [
				ui.closed,
				ui.minimized,
				view,
				shownCount,
				activeTasks.length
			]);
			if (ui.closed) return null;
			if (ui.minimized) {
				const label = boundTask ? `${t("minibar.current")}: ${boundTask.title}` : activeTasks.length > 0 ? `${t("minibar.current")}: ${activeTasks.length} ${t("minibar.tasks")}` : t("minibar.no-task");
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MiniBar, {
					label,
					hint: t("minibar.click-expand"),
					showHints,
					position: ui.panelPosition,
					theme: style,
					onMove: uiActions.setPanelPosition,
					open: expand
				});
			}
			const doneCount = activeTasks.filter((task) => {
				const steps = task.steps || [];
				const totalSteps = task.totals?.steps ?? steps.length;
				const done = task.totals?.completedSteps ?? steps.filter((s) => s.status === "completed").length;
				return totalSteps > 0 && done === totalSteps;
			}).length;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: TaskPanel_module_css_default.panel,
				ref: panelRef,
				style: {
					left: (dragPos ?? ui.panelPosition).x,
					top: (dragPos ?? ui.panelPosition).y
				},
				"data-theme": style === "native" ? void 0 : style,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: TaskPanel_module_css_default.dragHandle,
						onMouseDown: handleDragStart,
						title: showHints ? t("task.drag") : void 0,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { className: TaskPanel_module_css_default.handleGrip })
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
						className: TaskPanel_module_css_default.header,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: TaskPanel_module_css_default.headerLeft,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								type: "button",
								className: TaskPanel_module_css_default.headerIconBtn,
								onClick: cycleTheme,
								title: showHints ? styleLabel : void 0,
								"aria-label": styleLabel,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconFolderOpenOutline16, { className: TaskPanel_module_css_default.headerIcon })
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
								className: TaskPanel_module_css_default.headerTitle,
								children: viewTitle
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: TaskPanel_module_css_default.headerRight,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "ghost",
									size: "sm",
									onClick: cycleView,
									"aria-label": t("view.cycle"),
									title: showHints ? `${t("view.cycle")}（${view} → ${VIEW_CYCLE[(VIEW_CYCLE.indexOf(view) + 1) % VIEW_CYCLE.length]}）` : void 0,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
										width: "16",
										height: "16",
										viewBox: "0 0 24 24",
										fill: "none",
										stroke: "currentColor",
										strokeWidth: "2",
										strokeLinecap: "round",
										strokeLinejoin: "round",
										"aria-hidden": "true",
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M2 6h4" }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M2 10h4" }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M2 14h4" }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M2 18h4" }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
												width: "16",
												height: "20",
												x: "4",
												y: "2",
												rx: "2"
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M15 2v20" }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M15 7h5" }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M15 12h5" }),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M15 17h5" })
										]
									})
								}),
								view === "task" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: TaskPanel_module_css_default.counts,
									children: activeTasks.length > 0 ? `${t("panel.active")} ${activeTasks.length} · ${doneCount}/${activeTasks.length}` : ""
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "ghost",
									size: "sm",
									className: showHints ? void 0 : TaskPanel_module_css_default.hintsOff,
									onClick: () => uiActions.toggleHints(),
									"aria-pressed": !showHints,
									"aria-label": showHints ? t("panel.hints-off") : t("panel.hints-on"),
									title: showHints ? t("panel.hints-off") : t("panel.hints-on"),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconQuestionOutline14, { size: 16 })
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "ghost",
									size: "sm",
									onClick: () => uiActions.minimize(),
									"aria-label": t("panel.minimize"),
									title: showHints ? t("panel.minimize") : void 0,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronDownOutline14, {})
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "ghost",
									size: "sm",
									onClick: () => uiActions.close(),
									"aria-label": t("panel.close"),
									title: showHints ? t("panel.close") : void 0,
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconCloseOutline16, {})
								})
							]
						})]
					}),
					degraded.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: TaskPanel_module_css_default.notice,
						children: t("panel.degraded", { names: degraded.join(", ") })
					}),
					!sessionId && service(ctx, "sessions") !== void 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: TaskPanel_module_css_default.notice,
						children: t("panel.no-session")
					}),
					syncError && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: TaskPanel_module_css_default.notice,
						children: [
							t("panel.sync-failed"),
							": ",
							syncError
						]
					}),
					view !== "task" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MemoryView, {
						ctx,
						sessionId,
						scope: view,
						root: data.root ?? null,
						boundTaskId: data.boundTaskId,
						showHints,
						t
					}) : activeTasks.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: TaskPanel_module_css_default.emptyState,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: TaskPanel_module_css_default.emptyTitle,
								children: t("panel.empty")
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: TaskPanel_module_css_default.emptyDesc,
								children: t("panel.empty-desc")
							}),
							syncing && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: TaskPanel_module_css_default.syncHint,
								children: t("panel.syncing")
							})
						]
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						ref: listRef,
						className: TaskPanel_module_css_default.taskList,
						children: [
							visibleTasks.map((task) => {
								const expanded = ui.expandedTaskIds.includes(task.id);
								const isBound = data.boundTaskId === task.id;
								return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TaskCard, {
									task,
									isBound,
									expanded,
									onToggleExpand: () => uiActions.toggleTaskExpanded(task.id),
									onSwitch: () => handleAction("switch", task.id),
									onUnbind: () => runLine("/tasks unbind"),
									onArchive: () => handleAction("archive", task.id),
									onRename: (value) => commitTitle(task.id, value),
									onEditStep: (index, value) => commitStepText(task.id, index, value),
									onCycleStatus: (index) => cycleStatus(task.id, index),
									onReorderSteps: (from, to) => reorderSteps(task.id, from, to),
									onInsightAction: (action, id) => void handleInsightTask(action, id),
									showHints,
									syncing,
									t
								}, task.id);
							}),
							syncing && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: TaskPanel_module_css_default.syncHint,
								children: t("panel.syncing")
							}),
							shownCount < activeTasks.length && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								ref: sentinelRef,
								className: TaskPanel_module_css_default.memSentinel,
								"aria-hidden": "true"
							}), typeof IntersectionObserver === "undefined" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: TaskPanel_module_css_default.memFooter,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
									variant: "outline",
									size: "sm",
									onClick: () => setShownCount((n) => nextTaskCount(n, activeTasks.length)),
									children: t("panel.loadMore")
								})
							})] })
						]
					})
				]
			});
		}
		// \0dsh-css:src/client/TaskCommandNode.module.css.mjs
		const css$1 = "._9r5h7a_row{max-width:100%;color:var(--dsw-alias-label-tertiary);white-space:nowrap;text-overflow:ellipsis;align-items:center;gap:6px;padding:2px 0;font-size:12px;line-height:20px;display:inline-flex;overflow:hidden}._9r5h7a_row[data-variant=ok]{color:var(--dsw-alias-label-secondary)}._9r5h7a_row[data-variant=error]{color:var(--dsw-alias-state-warn-label,#b7791f)}._9r5h7a_row[data-variant=running]{color:var(--dsw-alias-label-dimmed)}._9r5h7a_icon{color:var(--dsw-alias-label-tertiary);flex:none}";
		const tagId$1 = "@dsh-verified/dsh-project-memory/TaskCommandNode.module.css";
		if (typeof document !== "undefined") {
			const selector = "style[data-plugin-css=" + JSON.stringify(tagId$1) + "]";
			const existing = document.querySelector(selector);
			if (existing) existing.textContent = css$1;
			else {
				const tag = document.createElement("style");
				tag.dataset.plugin = "@dsh-verified/dsh-project-memory";
				tag.dataset.pluginCss = tagId$1;
				tag.textContent = css$1;
				document.head.appendChild(tag);
			}
		}
		var TaskCommandNode_module_css_default = {
			"icon": "_9r5h7a_icon",
			"row": "_9r5h7a_row"
		};
		// src/client/TaskCommandNode.tsx
		/**
		* /tasks（contains /tasks insight …）Andold version /task、/insight nodeOfrenderer（conversation.chat.commandview）。
		* ColumnTabletypeCommandonlydisplayoneRowsummary；memoryActionclassonlydisplayonesentenceresult——
		* itemOf：large JSON payloadabsolutenot wholesegmentrenderintopairwords（OtherwisecutViewwillspam）。
		*/
		function TaskCommandNode({ node, ctx }) {
			const t = ctx ? translatorFor(ctx) : (key) => key;
			const name = node?.name ?? "task";
			const outcome = node?.outcome ?? null;
			const tokens = (typeof node?.args === "string" ? node.args : "").trim().split(/\s+/).filter(Boolean);
			const verb = tokens[0] ?? "";
			const sub = tokens[1] ?? "";
			const isTasks = name === "tasks";
			const isInsight = name === "insight" || isTasks && verb === "insight";
			const insightVerb = name === "insight" ? verb : sub;
			const isList = isInsight ? name === "insight" ? !verb || verb === "list" : sub === "list" : isTasks && !verb;
			const text = outcome?.text ?? "";
			const parsedTasks = isInsight ? null : parseTaskPayloadText(text);
			const parsedInsights = isInsight ? parseInsightPayloadText(text) : null;
			const live = (0, react.useRef)(outcome === null);
			(0, react.useEffect)(() => {
				if (!parsedTasks || !live.current) return;
				taskDataStore.actions.setTasks({
					tasks: parsedTasks.tasks,
					boundTaskId: parsedTasks.boundId,
					archivedCount: parsedTasks.archived,
					root: parsedTasks.root
				});
				if (isList) taskUIStore.actions.open();
			}, [text]);
			if (outcome === null) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: TaskCommandNode_module_css_default.row,
				"data-variant": "running",
				children: [
					"/",
					name,
					" ",
					t("task.running")
				]
			});
			if (outcome.kind === "error") {
				const brief = String(text ?? "").split("\n")[0].slice(0, 120);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: TaskCommandNode_module_css_default.row,
					"data-variant": "error",
					children: [
						"/",
						name,
						" ",
						t("task.failed"),
						brief ? `：${brief}` : ""
					]
				});
			}
			if (isList && (isInsight ? parsedInsights : parsedTasks)) return null;
			if (isInsight) {
				const note = String(text ?? "").split("\n")[0].slice(0, 120);
				const label = name === "insight" ? "/insight" : "/tasks insight";
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: TaskCommandNode_module_css_default.row,
					"data-variant": "ok",
					children: [
						label,
						" ",
						insightVerb,
						" ",
						note || t("step.completed")
					]
				});
			}
			if (!isList) {
				const note = String(text ?? "").split(/\n{2,}/)[0].replace(/```.*$/s, "").trim().slice(0, 200);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: TaskCommandNode_module_css_default.row,
					"data-variant": "ok",
					children: [
						"/",
						name,
						" ",
						note || t("step.completed")
					]
				});
			}
			const count = parsedTasks ? parsedTasks.tasks.length : 0;
			const archived = parsedTasks ? parsedTasks.archived : 0;
			const archivedSuffix = archived ? t("task.archived-suffix", { count: archived }) : "";
			const label = parsedTasks ? t("task.list-label", {
				count,
				archived: archivedSuffix
			}) : `/${name} ${t("task.executed")}`;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: TaskCommandNode_module_css_default.row,
				"data-variant": "ok",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconFolderOpenOutline16, { className: TaskCommandNode_module_css_default.icon }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: label })]
			});
		}
		// src/client/ShowTaskPanelNode.tsx
		/**
		* `show_task_panel` ToolcallOfSessioninnerView —— itOffunction is**put panelOpen**。
		*
		* whythisthings mustinthisIndo：panelOfdisplayState（closed / minimized）is**browseside**Of
		* （`task-ui-store.ts`），HostProcesstouchnot reachit。HostsideoriginalthiswriteOfis
		* `exec.ctx.events.emit('dsh:task-panel:show')`，andHostContractInrootthisnone `ctx`：
		*
		*   packages/core/tools/src/index.ts:418
		*   export interface ToolRunContext extends ToolExecution {
		*     deferContext(context: UserMessage): void
		*     concludeTurn(): void
		*   }
		*
		* thusthatitemsTooleachtimesallonlyReturn「Nonemethodgetupcontext」，panelfromcomenot willOpen —— PluginInuniqueOf
		* HostCommandoutside，This isnthtwoitems"writedonebutno generateeffect"Ofsurface（detailSee CHANGELOG 0.5.14）。
		*
		* positivesureOfpositionisHostgiveoutOfextendpoint：`ui-tool` Registerdone `conversation.chat.node`（key `tool-call`），
		* itsdownhaveitemsby**Toolname**dividesendOfitemslot `tool.call.toolview`（Contractoriginaltext：*Any name is allowed,
		* including tools registered by your package. Register with `key: '<tool name>'`*）。
		* inthisInrecognizecollar `show_task_panel` this key，Toolresultonerenderthenput panelOpen。
		*/
		/**
		* onlyin**presentfieldExecute**timeOpenpanel。
		*
		* historynodeinRefresh / cutreplaceSessionafterMounttimewill**directly**placeat `result` stagesegment；presentfieldcallrulewillfirstviapass
		* `preparing` / `start`。thisAnd `/tasks` CommandnodeuseOfcriteriasamemodel（See `TaskCommandNode.tsx`
		* Of `live` ref）：Refreshafteronlydisplay、not againopenpanel，OtherwiseeachtimesOpenSessionallwillbounceOncepanel。
		*/
		function ShowTaskPanelNode(props) {
			const phase = props?.phase;
			const live = (0, react.useRef)(phase !== "result");
			(0, react.useEffect)(() => {
				if (phase !== "result" || !live.current) return;
				live.current = false;
				taskUIStore.actions.open();
			}, [phase]);
			return null;
		}
		/** put `show_task_panel` OfViewRegisterintoHostOf `tool.call.toolview` slot。 */
		function registerShowTaskPanelView(slots, keep) {
			slots.inject("tool.call.toolview", () => {
				const off = slots.register({
					name: "tool.call.toolview",
					key: "show_task_panel"
				}, ShowTaskPanelNode);
				if (typeof keep === "function") keep(off);
			});
		}
		// src/client/slash.ts
		/** sourceOfstablemarkrecognize：same trigger innerunique，repeatrepeatRegisterwillthrow error。 */
		const SLASH_SOURCE_NAME = "project-memory";
		/** menuSinglethreeRow。orderimmediatelyrenderorder；titlerepeatusepanelalreadyhaveOf view.* textcase，guaranteeAndpanelViewnameConsistent。 */
		const ROWS = [
			{
				labelKey: "view.task",
				descriptionKey: "slash.tasks-desc",
				icon: IconChecklistOutline16,
				match: ["tasks", "task"],
				view: "task"
			},
			{
				labelKey: "view.project",
				descriptionKey: "slash.project-desc",
				icon: IconLightOutline16,
				match: [
					"memory",
					"project",
					"insight"
				],
				view: "project"
			},
			{
				labelKey: "view.global",
				descriptionKey: "slash.global-desc",
				icon: IconGlobeOutline16,
				match: [
					"memory",
					"global",
					"insight"
				],
				view: "global"
			}
		];
		/**
		* oneroundcandidate：putthreeRowassemblybecomemenuSingleRow，againbyQueryAndpositionFilter。
		* threeRowallnot connectParameter（Actionfullinpanel cardIn），placewithpositionFilteronlydoonepiecething：non leading positionnot bouncethiswholeGroup
		* （RowinneroutpresentOf `/` multiplehalfispath）。
		* @param t - translatefuncnumber。
		* @param req - HostgiveOfcandidateRequest（query / position）。
		* @returns menuSingleRow；forevernot Throw。
		*/
		function buildSlashCandidates(t, req) {
			if (req?.position !== void 0 && req.position !== "leading") return [];
			const query = typeof req?.query === "string" ? req.query.trim().toLowerCase() : "";
			return ROWS.map((row) => {
				const title = t(row.labelKey);
				return {
					name: title,
					label: title,
					description: t(row.descriptionKey),
					icon: row.icon,
					section: t("slash.group"),
					terms: [title, ...row.match].map((term) => term.toLowerCase())
				};
			}).filter((row) => query === "" || row.terms.some((term) => term.startsWith(query))).map(({ terms: _terms, ...candidate }) => candidate);
		}
		/**
		* putTrigger token fromdraftIndeletedrop（span do CAS：draftbychangedthenreject，whatallnot move）。
		* AndHost command sourceinfocostmenuSinglepointhitissameItemsContractEvent。
		* @returns true Tableshowsurerealinfocostdropdone。
		*/
		function consumeSpan(deps, pick) {
			try {
				const scope = deps.sessions?.scope?.(pick?.session?.sessionId);
				if (!scope || typeof scope.bail !== "function") return false;
				return scope.bail(scope, "slash/input-consume-token", { guard: {
					kind: "span",
					span: pick.span
				} }) === true;
			} catch (err) {
				console.warn("[dsh-project-memory] slash token consume failed:", err);
				return false;
			}
		}
		/**
		* OncemenuSinglepointhit：infocostdropTrigger token after**directlyOpenpanelOfpairshouldpage** —— thisthreeRowis「OpencertainitemsView」not
		* 「ExecuteCommand」，`closed`/`view` isbrowsesideState；not Return claim iscausefornoneParameterneedfill，infocostFailstillcutpage。
		* @param t - translatefuncnumber（bycurrentlanguageputcandidate name Mapreturn ROWS）。
		* @param deps - SessionServiceAnd UI store Action。
		* @param pick - HostgiveOfpointhitpayload。
		* @returns PickOutcome；takenot reachcanuseshapetimeReturn undefined（menuSingleaccording toconstantClose，draftnot move）。
		*/
		function dispatchSlashPick(t, deps, pick) {
			const title = pick?.candidate?.name;
			if (typeof title !== "string" || title === "") return void 0;
			const row = ROWS.find((candidate) => t(candidate.labelKey) === title);
			if (row === void 0) return void 0;
			consumeSpan(deps, pick);
			try {
				deps.openView(row.view);
			} catch (err) {
				console.warn(`[dsh-project-memory] open view ${row.view} failed:`, err);
			}
			return "handled";
		}
		/**
		* createRegistergive `ctx.inputTriggers.registerSource` Ofsourcepairimage。
		* @param ctx - client rootupcontext（onlyread locale）。
		* @param deps - SessionServiceAndCommandExecutechannel。
		* @returns Triggersource；onlyDependencyHostOfpublicopenContractfield。
		*/
		function createSlashSource(ctx, deps) {
			const t = translatorFor(ctx);
			return {
				trigger: "/",
				name: SLASH_SOURCE_NAME,
				order: 1,
				showGroupTitle: false,
				candidates: async (_session, req) => buildSlashCandidates(t, req),
				onPick: (pick) => dispatchSlashPick(t, deps, pick)
			};
		}
		// \0dsh-css:src/client/SettingsCard.module.css.mjs
		const css = ".CSjuLW_card{box-sizing:border-box;border:.5px solid var(--dsw-alias-settings-card-stroke,var(--dsw-alias-border-l4,#00000029));border-radius:var(--dsw-radius-lg,16px);background:var(--dsw-alias-bg-layer-3,#fff);transition:border-color .16s,background .16s}.CSjuLW_card:hover{border-color:var(--dsw-alias-label-dimmed,#c8ccd4)}.CSjuLW_cardOpen{background:var(--dsw-alias-bg-layer-2,#f7f8fa);border-color:var(--dsw-alias-label-dimmed,#c8ccd4)}.CSjuLW_header{-webkit-appearance:none;appearance:none;border-radius:inherit;width:100%;font:inherit;color:inherit;text-align:left;cursor:pointer;background:0 0;border:0;align-items:center;gap:12px;padding:14px 16px;display:flex}.CSjuLW_header:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4f6ef7);outline-offset:-2px}.CSjuLW_headText{flex-direction:column;flex:1;gap:4px;min-width:0;display:flex}.CSjuLW_name{color:var(--dsw-alias-label-primary,#1f2328);font-size:15px;font-weight:600;line-height:1.4}.CSjuLW_desc{color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:13px;line-height:1.5}.CSjuLW_unsaved{color:var(--dsw-alias-label-secondary,#6b7280);background:var(--dsw-alias-bg-module-platform,#eef0f4);border-radius:9px;flex:none;padding:0 6px;font-size:11px;font-weight:600;line-height:17px}.CSjuLW_chevron{color:var(--dsw-alias-label-tertiary,#8b93a1);flex:none;transition:transform .16s;display:inline-flex}.CSjuLW_chevronOpen{transform:rotate(180deg)}.CSjuLW_body{border-top:1px solid var(--dsw-alias-border-l2,#e5e7eb);margin:0 16px;padding-bottom:8px}.CSjuLW_row{align-items:center;gap:12px;padding:12px 0;display:flex}.CSjuLW_row+.CSjuLW_row{border-top:1px solid var(--dsw-alias-border-l2,#e5e7eb)}.CSjuLW_labelBox{flex-direction:column;flex:1;gap:3px;min-width:0;display:flex}.CSjuLW_label{color:var(--dsw-alias-label-primary,#1f2328);font-size:13px;line-height:20px}.CSjuLW_hint{color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:12px;line-height:18px}.CSjuLW_control{flex:none;align-items:center;gap:6px;display:flex}.CSjuLW_number{box-sizing:border-box;border:1px solid var(--dsw-alias-border-l2,#d1d5db);background:var(--dsw-alias-bg-layer-3,#fff);width:84px;font:inherit;color:var(--dsw-alias-label-primary,#1f2328);text-align:right;border-radius:7px;padding:6px 8px;font-size:12px;line-height:18px}.CSjuLW_number:disabled{opacity:.5;cursor:default}.CSjuLW_number:focus{border-color:var(--dsw-alias-brand-primary,#4f6ef7);outline:2px solid color-mix(in srgb, var(--dsw-alias-brand-primary,#4f6ef7) 18%, transparent)}.CSjuLW_number[aria-invalid=true]{border-color:var(--dsw-alias-state-error-primary,#dc2626)}.CSjuLW_unit{color:var(--dsw-alias-label-tertiary,#8b93a1);font-size:12px;line-height:18px}.CSjuLW_actions{border-top:1px solid var(--dsw-alias-border-l2,#e5e7eb);justify-content:flex-end;align-items:center;gap:8px;padding:12px 0 4px;display:flex}.CSjuLW_failed{min-width:0;color:var(--dsw-alias-label-error,#dc2626);flex:1;margin:0;font-size:12px;line-height:18px}.CSjuLW_notice{color:var(--dsw-alias-label-tertiary,#8b93a1);margin:0;padding:12px 0;font-size:12px;line-height:18px}";
		const tagId = "@dsh-verified/dsh-project-memory/SettingsCard.module.css";
		if (typeof document !== "undefined") {
			const selector = "style[data-plugin-css=" + JSON.stringify(tagId) + "]";
			const existing = document.querySelector(selector);
			if (existing) existing.textContent = css;
			else {
				const tag = document.createElement("style");
				tag.dataset.plugin = "@dsh-verified/dsh-project-memory";
				tag.dataset.pluginCss = tagId;
				tag.textContent = css;
				document.head.appendChild(tag);
			}
		}
		var SettingsCard_module_css_default = {
			"actions": "CSjuLW_actions",
			"body": "CSjuLW_body",
			"card": "CSjuLW_card",
			"cardOpen": "CSjuLW_cardOpen",
			"chevron": "CSjuLW_chevron",
			"chevronOpen": "CSjuLW_chevronOpen",
			"control": "CSjuLW_control",
			"desc": "CSjuLW_desc",
			"failed": "CSjuLW_failed",
			"headText": "CSjuLW_headText",
			"header": "CSjuLW_header",
			"hint": "CSjuLW_hint",
			"label": "CSjuLW_label",
			"labelBox": "CSjuLW_labelBox",
			"name": "CSjuLW_name",
			"notice": "CSjuLW_notice",
			"number": "CSjuLW_number",
			"row": "CSjuLW_row",
			"unit": "CSjuLW_unit",
			"unsaved": "CSjuLW_unsaved"
		};
		// src/client/settings-card.tsx
		/**
		* Plugindetail pageOf「common settings」card。
		*
		* seat is `plugins.bundle.config`（key = Packagename），appearance likeHostselfOfPlugincardlong：
		* oneRowtitle + description + fold arrow，**Defaultcollapse**；expandafterisoneColumnswitch，bottom rightpairalignedonesave。
		*
		* Datasurface**fullygoHostsetting**，not self-builtnthtwocopyConfig：
		*   Config Inmarked `.volatile()` Offield → Host settings documentOfonenamingspace（ns = Itemsitem id
		*   `project-memory`）→ client `ctx.configForms.get('project-memory')` readwrite → HostValidate +
		*   revision fence + volatile originalgroundUpgrade（not RestartPlugin）。thisInalreadynot write profile Of yml，neitherCache
		*   Value：cardforeverisHostthatcopyConfigOfproject，CommandRowchangeConfigandthisInchangeConfigissameItemschainpath。
		*
		* onlyput**UsertrueOfwillthinktune、andtunedonenot willletmemorylosetrue**OfKnob（See SETTINGS_FIELDS Comments）。
		* memoryDir / roots / insight.* thisclassonechangethenreplaceDatapositionOrneedneedreasonsolveupcontextOf，stillkeepin profile。
		*/
		/** bundle Packagename：`plugins.bundle.config` Of key mustAnd profile InInstallOfPackagenameConsistent。 */
		const SETTINGS_PACKAGE_NAME = "@dsh-verified/dsh-project-memory";
		/** This plugin declares on profile Of loader Itemsitem id（bundle Of cordis.patch.yml fixdeadOfthatitems），alsois settings namingspace。 */
		const SETTINGS_ENTRY_ID = "project-memory";
		/** cardtextcaseOf locale namingspace。Andpanelsharedonecopydictionary，butindependentRegister，mutualnot affect。 */
		const SETTINGS_NS = "dsh-project-memory.settings";
		/**
		* cardeditOffield；orderimmediatelyrenderorder。
		*
		* enterchoosemarkstandardonlytwoItems：**Userwillmainmovethinktune**，and**tunebaddonenot willletmemorylosetrue**。
		*   - `autoIndexOnFirstUse`：replaceitemitemtimemostconstantSeeOfdemand（"startthenputthisInIndexgood"），Defaultclose。
		*   - `watchInterval`：backgroundRefreshuniqueValuegettuneOfbecomethisKnob（freqrate）。monitorviewthisbody**not mentionprovideClose**——
		*     closedropaftermemoryonlywillmorecomemoreold，thatnotonechooseitem，isonepit。
		*   - `llmQueryExpansion`：uniquedirectlyflower token Ofswitch，thatbyUserselfdecide。
		* deliberate**none**Of：lazyIndexing（Default on，closedroponlywillletassertchangeold）、enableTypeScript（innerpartimplement
		* finesection，UserNonefromjudge）、watch（Seeup）、memoryDir / roots / Scanuplimit（changeOfisDatafallinwhich）。
		*/
		const SETTINGS_FIELDS = [
			"autoIndexOnFirstUse",
			"watchInterval",
			"llmQueryExpansion"
		];
		/** layouterfield：draftis `'true'` / `'false'`，itsittextthisjudgeforillegal（blocksave，andnotswallow）。 */
		function settingsBooleanField(field) {
			return {
				field,
				format: (value) => typeof value === "boolean" ? String(value) : "",
				parse: (text) => text === "true" ? {
					kind: "set",
					value: true
				} : text === "false" ? {
					kind: "set",
					value: false
				} : void 0
			};
		}
		/** put `project-memory` namingspacebridgetocardOfStateup。 */
		var SettingsCardController = class {
			form;
			store;
			expanded = false;
			/**
			* @param scope - HostcommonshareConfigTableSingle（`ctx.configForms.get('project-memory')`）
			*/
			constructor(scope) {
				this.form = new _deepseek_ai_dsh_client_ui_primitives.SettingsFormModel(scope, [
					settingsBooleanField("autoIndexOnFirstUse"),
					(0, _deepseek_ai_dsh_client_ui_primitives.settingsNumberField)("watchInterval"),
					settingsBooleanField("llmQueryExpansion")
				]);
				this.store = this.form.bind(() => this.projection());
			}
			/**
			* constructslotposInjectedsurface。
			* @returns snapshothookitem、expandActionAndTableSingleAction
			*/
			inject() {
				return {
					hooks: { settingsCard: this.store },
					toggleExpanded: () => {
						this.expanded = !this.expanded;
						this.store.set(this.projection());
					},
					...this.form.actions()
				};
			}
			/** releaseputpairHostnamingspaceOfSubscribe。 */
			dispose() {
				this.form.dispose();
			}
			projection() {
				const fields = {};
				for (const field of SETTINGS_FIELDS) fields[field] = this.form.field(field);
				return {
					...this.form.shell(),
					expanded: this.expanded,
					fields
				};
			}
		};
		/** oneRow：leftsidetitle + description，rightsidecontrol（AndHostPlugincardOfRowsamebuild）。 */
		function SettingRow(props) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: SettingsCard_module_css_default.row,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: SettingsCard_module_css_default.labelBox,
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: SettingsCard_module_css_default.label,
						children: props.title
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: SettingsCard_module_css_default.hint,
						children: props.hint
					})]
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: SettingsCard_module_css_default.control,
					children: props.children
				})]
			});
		}
		/** HostExportOf"canrenderComponent"：normalfuncnumberComponent，Or `forwardRef` / `memo` ReturnOfpairimage。 */
		function isComponent(value) {
			return typeof value === "function" || typeof value === "object" && value !== null;
		}
		/** renderermissinghookitemtimeOfoccupyposState：cardonlydisplaytitle，not readanyHostValue。 */
		const UNAVAILABLE_STATE = {
			available: false,
			writable: false,
			dirty: false,
			invalid: false,
			saving: false,
			failed: false,
			expanded: false,
			fields: Object.fromEntries(SETTINGS_FIELDS.map((field) => [field, {
				text: "",
				overridden: false,
				invalid: false
			}]))
		};
		/** non Hook Ofstablereturnreturn：hook numberamountintwotimesrenderofintervalunchanged，avoidConditioncall Hooks。 */
		const fallbackHook = (selector) => selector(UNAVAILABLE_STATE);
		/**
		* renderthisPluginOfcommon settings。
		* @param props - TableSinglesnapshotAndAction（byslotposInjected）
		* @returns foldcard；`summary` Viewnot render
		*/
		function SettingsCard(props) {
			const t = props.t ?? createTranslate(en);
			const state = (props.useSettingsCard ?? fallbackHook)((snapshot) => snapshot);
			const discard = props.discard;
			(0, react.useEffect)(() => () => {
				discard?.();
			}, [discard]);
			if (props.view === "summary") return null;
			const edit = props.edit;
			const save = props.save;
			if (edit === void 0 || save === void 0) return null;
			const disabled = !state.writable || state.saving;
			const on = (field) => state.fields[field]?.text === "true";
			const toggle = (field, next) => {
				edit(field, next ? "true" : "false");
			};
			const expanded = state.expanded === true;
			const saveBlocked = !state.dirty || state.invalid || state.saving || !state.writable;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: expanded ? `${SettingsCard_module_css_default.card} ${SettingsCard_module_css_default.cardOpen}` : SettingsCard_module_css_default.card,
				"data-project-memory-settings": true,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
					type: "button",
					className: SettingsCard_module_css_default.header,
					"aria-expanded": expanded,
					onClick: props.toggleExpanded,
					children: [
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: SettingsCard_module_css_default.headText,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: SettingsCard_module_css_default.name,
								children: t("settings.title")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: SettingsCard_module_css_default.desc,
								children: t("settings.subtitle")
							})]
						}),
						state.dirty ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: SettingsCard_module_css_default.unsaved,
							children: t("settings.unsaved")
						}) : null,
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: expanded ? `${SettingsCard_module_css_default.chevron} ${SettingsCard_module_css_default.chevronOpen}` : SettingsCard_module_css_default.chevron,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(IconChevronDownOutline14, {})
						})
					]
				}), expanded ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: SettingsCard_module_css_default.body,
					children: state.available ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
						!state.writable ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: SettingsCard_module_css_default.notice,
							children: t("settings.form.readOnly")
						}) : null,
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingRow, {
							title: t("settings.autoIndexOnFirstUse.title"),
							hint: t("settings.autoIndexOnFirstUse.hint"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Switch, {
								checked: on("autoIndexOnFirstUse"),
								disabled,
								label: t("settings.autoIndexOnFirstUse.title"),
								onChange: (next) => {
									toggle("autoIndexOnFirstUse", next);
								}
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(SettingRow, {
							title: t("settings.watchInterval.title"),
							hint: t("settings.watchInterval.hint"),
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
								className: SettingsCard_module_css_default.number,
								type: "number",
								min: 5,
								max: 600,
								step: 1,
								inputMode: "numeric",
								"aria-label": t("settings.watchInterval.title"),
								value: state.fields.watchInterval.text,
								disabled,
								"aria-invalid": state.fields.watchInterval.invalid || void 0,
								onChange: (event) => {
									edit("watchInterval", event.target.value);
								}
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: SettingsCard_module_css_default.unit,
								children: t("settings.unit.seconds")
							})]
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsx)(SettingRow, {
							title: t("settings.llmQueryExpansion.title"),
							hint: t("settings.llmQueryExpansion.hint"),
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Switch, {
								checked: on("llmQueryExpansion"),
								disabled,
								label: t("settings.llmQueryExpansion.title"),
								onChange: (next) => {
									toggle("llmQueryExpansion", next);
								}
							})
						}),
						/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: SettingsCard_module_css_default.actions,
							children: [state.failed ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: SettingsCard_module_css_default.failed,
								role: "status",
								children: t("settings.form.saveFailed")
							}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.Button, {
								variant: "primary",
								size: "sm",
								disabled: saveBlocked,
								onClick: save,
								children: state.saving ? t("settings.form.saving") : t("settings.form.save")
							})]
						})
					] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
						className: SettingsCard_module_css_default.notice,
						children: t("settings.form.unavailable")
					})
				}) : null]
			});
		}
		/**
		* Registercard（softDependency，forevernot Throw）。
		*
		* twolayergate：
		*   1. embedset `inject(['slots','configForms','locale'])` —— HostnonesettingServicetimethisInrootthisnot run；
		*   2. `configForms.whileServed(['project-memory'])` + `slots.inject('plugins.bundle.config')`
		*      —— namingspaceno byHostmentionprovide、OrthatVersionnonethisslottime，not keepdownanyRegistertraces。
		* @param ctx - client rootupcontext
		*/
		function registerSettingsCard(ctx) {
			if (typeof ctx?.inject !== "function") return;
			if (service(ctx, "configForms")) {
				const missing = [
					"slots",
					"configForms",
					"locale"
				].filter((name) => !service(ctx, name));
				if (missing.length) console.warn(`[${SETTINGS_NS}] settings card unavailable: missing client service(s) ${missing.join(", ")}`);
			}
			try {
				ctx.inject([
					"slots",
					"configForms",
					"locale"
				], (scope) => {
					try {
						mountSettingsCard(scope);
					} catch (err) {
						console.warn(`[${SETTINGS_NS}] settings card registration failed:`, err);
					}
				});
			} catch (err) {
				console.warn(`[${SETTINGS_NS}] settings card injection failed:`, err);
			}
		}
		/**
		* inalreadythenthreadOf scope upMountcard。
		* @param scope - threeServicealignedprepareOfembedsetupcontext
		*/
		function mountSettingsCard(scope) {
			const slots = scope?.slots;
			const configForms = scope?.configForms;
			const locale = scope?.locale;
			if (typeof slots?.inject !== "function" || typeof configForms?.get !== "function" || typeof configForms?.whileServed !== "function" || typeof locale?.register !== "function") return;
			if (typeof _deepseek_ai_dsh_client_ui_primitives.SettingsFormModel !== "function" || !isComponent(_deepseek_ai_dsh_client_ui_primitives.Switch) || !isComponent(_deepseek_ai_dsh_client_ui_primitives.Button)) {
				console.warn(`[${SETTINGS_NS}] host ui-primitives has no settings controls — visual settings disabled`);
				return;
			}
			const effect = typeof scope.effect === "function" ? scope.effect.bind(scope) : null;
			const keep = (dispose) => {
				if (typeof dispose !== "function" || effect === null) return;
				effect(() => () => {
					try {
						dispose();
					} catch {}
				});
			};
			try {
				keep(locale.register(SETTINGS_NS, { en }));
			} catch (err) {
				console.warn(`[${SETTINGS_NS}] locale dictionary already registered:`, err);
			}
			const controller = new SettingsCardController(configForms.get(SETTINGS_ENTRY_ID));
			keep(() => controller.dispose());
			keep(configForms.whileServed([SETTINGS_ENTRY_ID], () => slots.inject("plugins.bundle.config", () => slots.register({
				name: "plugins.bundle.config",
				key: SETTINGS_PACKAGE_NAME,
				locale: SETTINGS_NS,
				inject: () => controller.inject()
			}, SettingsCard))));
		}
		// src/client/client.ts
		/**
		* dsh-project-memory Client Entry
		*
		* dsh web (rc.1) Of client PluginContractfor cordis client plugin：
		*   export const inject = [<client Servicename>...]
		*   export function apply(ctx) { ... }
		*
		* thisPlugin**no top-level `inject` declareRequiredService**（See services.ts）：itisassembly-time gate，missingoneitemHost
		* thenrootthisnot call apply()，Tablepresentis"Pluginoutproblem、boundarysurfaceupbutsilentinfolose"。Servicechangeby `service()` presentfieldprobe，
		* missingdoneaccording toconstantMount、panelupdisplayoriginalcause、logInhitoneItemspointnamemissingitemOfalert。
		*
		* panelRegisterinto `shell.overlay`（Frame levelfloatlayer，additive ColumnTableslot）：
		* thatslotby ui-layout Of AppFrame declarerender（scope root，independentatrollmovecontaindevice），
		* Default click-through，Itemsitemselfneedopenstart pointer-events。
		*
		* onlyDependencyHost seed mentionprovideOfModule（react / dsh-client-ui-primitives），
		* Datavia remote.commands.execute Execute /tasks Commandget JSON snapshot。
		*
		* otheroneOptionalenhance：self-builtOf `/` menuSinglesource（slash.ts），putthreeItemsCommandreceiveintoonewithchartmarkand
		* smallsectiontitleOf「workflow」Group。it**wholebodyisOptionalOf**——Hostnone slash TriggerdeviceServicetimesilentskippass。
		*/
		const NS = "dsh-project-memory";
		const name = NS;
		/**
		* top level `inject` **keepempty**（RequiredServiceOfsoftDependencyclearSinglein services.ts Of `REQUIRED_SERVICES`）。
		*
		* thisnotomit，andisContractchoosechoose：cordis Oftop level inject isassembly-time gate，missingoneitemthenrootthisnot call
		* `apply()` —— wholeitems client halfedgesilentinfolose。keepemptyafter apply() onefixwillbycall，Servicemissingby
		* `missingServices()` inRuntimesayclear（panelupdisplay + logalert）。
		*/
		const inject = [];
		/**
		* Registerself-builtOf `/` menuSinglesource（See slash.ts）。
		*
		* wholesegmentallis**Optionalenhance**：Hostnone `inputTriggers` Service、OrthatServicereplacedoneContracttime，absolutecannottherefore
		* letwholeitems client Pluginhangdrop——that timeconnectTaskpanelonestartinfolose。`inputTriggers` thereforenot intoany `inject`
		* declare，andisgoembedset `ctx.inject` + twolayer try/catch（top level inject notfullsufficienttime cordis rootthisnot will
		* call apply，See services.ts）。
		* @param ctx - client rootupcontext
		*/
		function registerSlashSource(ctx) {
			if (typeof ctx?.inject !== "function") {
				console.warn(`[${NS}] host has no ctx.inject — slash menu group disabled`);
				return;
			}
			try {
				ctx.inject(["inputTriggers", "sessions"], (scope) => {
					try {
						const inputTriggers = scope?.inputTriggers;
						if (!inputTriggers || typeof inputTriggers.registerSource !== "function") {
							console.warn(`[${NS}] host has no inputTriggers.registerSource — slash menu group disabled`);
							return;
						}
						const source = createSlashSource(scope, {
							sessions: scope.sessions,
							openView: (view) => taskUIStore.actions.openView(view)
						});
						scope.effect(() => inputTriggers.registerSource(source), "dsh-project-memory: slash source");
					} catch (err) {
						console.warn(`[${NS}] slash source registration failed:`, err);
					}
				});
			} catch (err) {
				console.warn(`[${NS}] slash source injection failed:`, err);
			}
		}
		/**
		* MountTaskpanel（`shell.overlay` floatlayer + SessioninnerCommandnode + `show_task_panel` ToolView）。
		*
		* `slots` sameissoftDependency：presentbecomeOfthenuse；nonethen**waitit**（cordis Of `ctx.inject` isembedsetInjected，
		* onlygatethissegmentCallback，Pluginthisbodyaccording tosampleMount）。waitnot reachtimeby {@link reportDegradedLater} descriptionoriginalcause。
		* @param ctx - client rootupcontext
		*/
		function registerTaskPanel(ctx) {
			const mount = (slots, effect) => {
				if (!slots || typeof slots.inject !== "function") {
					console.warn(`[${NS}] host has no slots service — task panel disabled`);
					return;
				}
				const keep = (off) => {
					if (typeof off !== "function") return;
					const dispose = () => {
						try {
							off();
						} catch {}
					};
					if (typeof effect === "function") effect(() => dispose);
				};
				const register = (spec, component) => {
					try {
						keep(slots.register(spec, component));
					} catch (err) {
						console.warn(`[${NS}] slot registration failed:`, err);
					}
				};
				try {
					slots.inject("shell.overlay", () => register({
						name: "shell.overlay",
						id: "dsh-project-memory-task-panel",
						order: 100
					}, () => (0, react.createElement)(TaskPanelEntry, { ctx })));
					slots.inject("conversation.chat.commandview", () => register({
						name: "conversation.chat.commandview",
						key: "tasks"
					}, () => (0, react.createElement)(TaskCommandNode, { ctx })));
					registerShowTaskPanelView(slots, keep);
				} catch (err) {
					console.warn(`[${NS}] task panel registration failed:`, err);
				}
			};
			if (typeof ctx?.inject === "function") try {
				ctx.inject(["slots"], (scope) => mount(scope?.slots ?? service(ctx, "slots"), scope?.effect));
				return;
			} catch (err) {
				console.warn(`[${NS}] slots injection failed:`, err);
			}
			mount(service(ctx, "slots"), typeof ctx?.effect === "function" ? ctx.effect.bind(ctx) : void 0);
		}
		/**
		* passdonewidelimitphasestillthenreadnot reachRequiredServicetime，hit**oneItems**pointnamemissingitemOfalert。
		*
		* whynot in `apply()` Inimmediatelyreport：assemblyisAsyncOf，apply timecertainitemsServicestillno  provide isnormalOf
		* （thatsampleeachtimesstartallwillerrorreport）。widelimitphaseafterstillmissing，thenistrueOfmissing —— thisItemslogis"silentinfolose"Ofreversesurface。
		* @param ctx - client rootupcontext
		*/
		function reportDegradedLater(ctx) {
			later(ctx, DEGRADED_GRACE_MS, () => {
				const missing = missingServices(ctx);
				if (missing.length === 0) return;
				console.warn(`[${NS}] degraded: client service(s) unavailable in this assembly: ${missing.join(", ")} — the client half is mounted anyway; the task panel shows the same reason.`);
			});
		}
		function apply(ctx) {
			registerTaskPanel(ctx);
			registerSlashSource(ctx);
			registerSettingsCard(ctx);
			reportDegradedLater(ctx);
		}
		exports.apply = apply;
		exports.inject = inject;
		exports.name = name;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map