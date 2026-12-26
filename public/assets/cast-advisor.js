// \0rolldown/runtime.js
var o = Object.create, c = Object.defineProperty, g = Object.getOwnPropertyDescriptor, le = Object.getOwnPropertyNames, i = Object.getPrototypeOf, a = Object.prototype.hasOwnProperty, e = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports), s = (e, t, n, r) => {
	if (t && typeof t == "object" || typeof t == "function") for (let i of le(t)) !a.call(e, i) && i !== n && (r = g(t, i), c(e, i, {
		get: r && r.get && !r.configurable ? r.get : () => t[i],
		enumerable: !r || r.enumerable
	}));
	return e;
}, t = (e, t, n) => (n = e == null ? {} : o(i(e)), s(t || !e || !e.__esModule || !a.call(e, "default") ? c(n, "default", {
	value: e,
	enumerable: !0
}) : n, e)), 
// node_modules/react/cjs/react.production.js
l = /* @__PURE__ */ e(((e) => {
	var t = Symbol.for("react.transitional.element"), n = Symbol.for("react.portal"), r = Symbol.for("react.fragment"), i = Symbol.for("react.strict_mode"), a = Symbol.for("react.profiler"), o = Symbol.for("react.consumer"), s = Symbol.for("react.context"), c = Symbol.for("react.forward_ref"), l = Symbol.for("react.suspense"), u = Symbol.for("react.memo"), d = Symbol.for("react.lazy"), f = Symbol.for("react.activity"), p = Symbol.for("react.view_transition"), m = Symbol.iterator, h = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	}, g = Object.assign, _ = {};
	function v(e, t, n) {
		this.props = e, this.context = t, this.refs = _, this.updater = n || h;
	}
	function y() {}
	v.prototype.isReactComponent = {}, v.prototype.setState = function(e, t) {
		if (typeof e != "object" && typeof e != "function" && e != null) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, e, t, "setState");
	}, v.prototype.forceUpdate = function(e) {
		this.updater.enqueueForceUpdate(this, e, "forceUpdate");
	}, y.prototype = v.prototype;
	function b(e, t, n) {
		this.props = e, this.context = t, this.refs = _, this.updater = n || h;
	}
	var ee = b.prototype = new y();
	ee.constructor = b, g(ee, v.prototype), ee.isPureReactComponent = !0;
	var te = Array.isArray;
	function ne() {}
	var x = {
		H: null,
		A: null,
		T: null,
		S: null
	}, S = Object.prototype.hasOwnProperty;
	function re(e, n, r) {
		var i = r.ref;
		return {
			$$typeof: t,
			type: e,
			key: n,
			ref: i === void 0 ? null : i,
			props: r
		};
	}
	function ie(e) {
		return typeof e == "object" && !!e && e.$$typeof === t;
	}
	var C = /\/+/g;
	function ae(e, t) {
		return typeof e == "object" && e && e.key != null ? function(e) {
			var t = {
				"=": "=0",
				":": "=2"
			};
			return "$" + e.replace(/[=:]/g, function(e) {
				return t[e];
			});
		}("" + e.key) : t.toString(36);
	}
	function oe(e, r, i, a, o) {
		var s = typeof e;
		(s === "undefined" || s === "boolean") && (e = null);
		var c = !1;
		if (e === null) c = !0;
		else switch (s) {
			case "bigint":
			case "string":
			case "number":
				c = !0;
				break;
			case "object": switch (e.$$typeof) {
				case t:
				case n:
					c = !0;
					break;
				case d: return c = e._init, oe(c(e._payload), r, i, a, o);
			}
		}
		if (c) return o = o(e), c = a === "" ? "." + ae(e, 0) : a, te(o) ? (i = "", c != null && (i = c.replace(C, "$&/") + "/"), oe(o, r, i, "", function(e) {
			return e;
		})) : o != null && (ie(o) && (o = function(e, t) {
			return re(e.type, t, e.props);
		}(o, i + (o.key == null || e && e.key === o.key ? "" : ("" + o.key).replace(C, "$&/") + "/") + c)), r.push(o)), 1;
		c = 0;
		var l = a === "" ? "." : a + ":";
		if (te(e)) for (var u = 0; u < e.length; u++) a = e[u], s = l + ae(a, u), c += oe(a, r, i, s, o);
		else if (typeof (u = function(e) {
			return typeof e != "object" || !e ? null : typeof (e = m && e[m] || e["@@iterator"]) == "function" ? e : null;
		}(e)) == "function") for (e = u.call(e), u = 0; !(a = e.next()).done;) a = a.value, s = l + ae(a, u++), c += oe(a, r, i, s, o);
		else if (s === "object") {
			if (typeof e.then == "function") return oe(function(e) {
				switch (e.status) {
					case "fulfilled": return e.value;
					case "rejected": throw e.reason;
					default: switch (typeof e.status == "string" ? e.then(ne, ne) : (e.status = "pending", e.then(function(t) {
						e.status === "pending" && (e.status = "fulfilled", e.value = t);
					}, function(t) {
						e.status === "pending" && (e.status = "rejected", e.reason = t);
					})), e.status) {
						case "fulfilled": return e.value;
						case "rejected": throw e.reason;
					}
				}
				throw e;
			}(e), r, i, a, o);
			throw r = String(e), Error("Objects are not valid as a React child (found: " + (r === "[object Object]" ? "object with keys {" + Object.keys(e).join(", ") + "}" : r) + "). If you meant to render a collection of children, use an array instead.");
		}
		return c;
	}
	function se(e, t, n) {
		if (e == null) return e;
		var r = [], i = 0;
		return oe(e, r, "", "", function(e) {
			return t.call(n, e, i++);
		}), r;
	}
	function ce(e) {
		if (e._status === -1) {
			var t = (0, e._result)();
			t.then(function(n) {
				(e._status === 0 || e._status === -1) && (e._status = 1, e._result = n, t.status === void 0 && (t.status = "fulfilled", t.value = n));
			}, function(n) {
				(e._status === 0 || e._status === -1) && (e._status = 2, e._result = n, t.status === void 0 && (t.status = "rejected", t.reason = n));
			}), e._status === -1 && (e._status = 0, e._result = t);
		}
		if (e._status === 1) return e._result.default;
		throw e._result;
	}
	var le = typeof reportError == "function" ? reportError : function(e) {
		if (typeof window == "object" && typeof window.ErrorEvent == "function") {
			var t = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: typeof e == "object" && e && typeof e.message == "string" ? String(e.message) : String(e),
				error: e
			});
			if (!window.dispatchEvent(t)) return;
		} else if (typeof process == "object" && typeof process.emit == "function") {
			process.emit("uncaughtException", e);
			return;
		}
		console.error(e);
	};
	function ue(e) {
		var t = x.T, n = {};
		n.types = t === null ? null : t.types, x.T = n;
		try {
			var r = e(), i = x.S;
			i !== null && i(n, r), typeof r == "object" && r && typeof r.then == "function" && r.then(ne, le);
		} catch (e) {
			le(e);
		} finally {
			t !== null && n.types !== null && (t.types = n.types), x.T = t;
		}
	}
	function de(e) {
		var t = x.T;
		if (t !== null) {
			var n = t.types;
			n === null ? t.types = [e] : n.indexOf(e) === -1 && n.push(e);
		} else ue(de.bind(null, e));
	}
	var fe = {
		map: se,
		forEach: function(e, t, n) {
			se(e, function() {
				t.apply(this, arguments);
			}, n);
		},
		count: function(e) {
			var t = 0;
			return se(e, function() {
				t++;
			}), t;
		},
		toArray: function(e) {
			return se(e, function(e) {
				return e;
			}) || [];
		},
		only: function(e) {
			if (!ie(e)) throw Error("React.Children.only expected to receive a single React element child.");
			return e;
		}
	};
	e.Activity = f, e.Children = fe, e.Component = v, e.Fragment = r, e.Profiler = a, e.PureComponent = b, e.StrictMode = i, e.Suspense = l, e.ViewTransition = p, e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = x, e.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(e) {
			return x.H.useMemoCache(e);
		}
	}, e.addTransitionType = de, e.cache = function(e) {
		return function() {
			return e.apply(null, arguments);
		};
	}, e.cacheSignal = function() {
		return null;
	}, e.cloneElement = function(e, t, n) {
		if (e == null) throw Error("The argument must be a React element, but you passed " + e + ".");
		var r = g({}, e.props), i = e.key;
		if (t != null) for (a in t.key !== void 0 && (i = "" + t.key), t) !S.call(t, a) || a === "key" || a === "__self" || a === "__source" || a === "ref" && t.ref === void 0 || (r[a] = t[a]);
		var a = arguments.length - 2;
		if (a === 1) r.children = n;
		else if (1 < a) {
			for (var o = Array(a), s = 0; s < a; s++) o[s] = arguments[s + 2];
			r.children = o;
		}
		return re(e.type, i, r);
	}, e.createContext = function(e) {
		return e = {
			$$typeof: s,
			_currentValue: e,
			_currentValue2: e,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		}, e.Provider = e, e.Consumer = {
			$$typeof: o,
			_context: e
		}, e;
	}, e.createElement = function(e, t, n) {
		var r, i = {}, a = null;
		if (t != null) for (r in t.key !== void 0 && (a = "" + t.key), t) S.call(t, r) && r !== "key" && r !== "__self" && r !== "__source" && (i[r] = t[r]);
		var o = arguments.length - 2;
		if (o === 1) i.children = n;
		else if (1 < o) {
			for (var s = Array(o), c = 0; c < o; c++) s[c] = arguments[c + 2];
			i.children = s;
		}
		if (e && e.defaultProps) for (r in o = e.defaultProps) i[r] === void 0 && (i[r] = o[r]);
		return re(e, a, i);
	}, e.createRef = function() {
		return { current: null };
	}, e.forwardRef = function(e) {
		return {
			$$typeof: c,
			render: e
		};
	}, e.isValidElement = ie, e.lazy = function(e) {
		return {
			$$typeof: d,
			_payload: {
				_status: -1,
				_result: e
			},
			_init: ce
		};
	}, e.memo = function(e, t) {
		return {
			$$typeof: u,
			type: e,
			compare: t === void 0 ? null : t
		};
	}, e.startTransition = ue, e.unstable_useCacheRefresh = function() {
		return x.H.useCacheRefresh();
	}, e.use = function(e) {
		return x.H.use(e);
	}, e.useActionState = function(e, t, n) {
		return x.H.useActionState(e, t, n);
	}, e.useCallback = function(e, t) {
		return x.H.useCallback(e, t);
	}, e.useContext = function(e) {
		return x.H.useContext(e);
	}, e.useDebugValue = function() {}, e.useDeferredValue = function(e, t) {
		return x.H.useDeferredValue(e, t);
	}, e.useEffect = function(e, t) {
		return x.H.useEffect(e, t);
	}, e.useEffectEvent = function(e) {
		return x.H.useEffectEvent(e);
	}, e.useId = function() {
		return x.H.useId();
	}, e.useImperativeHandle = function(e, t, n) {
		return x.H.useImperativeHandle(e, t, n);
	}, e.useInsertionEffect = function(e, t) {
		return x.H.useInsertionEffect(e, t);
	}, e.useLayoutEffect = function(e, t) {
		return x.H.useLayoutEffect(e, t);
	}, e.useMemo = function(e, t) {
		return x.H.useMemo(e, t);
	}, e.useOptimistic = function(e, t) {
		return x.H.useOptimistic(e, t);
	}, e.useReducer = function(e, t, n) {
		return x.H.useReducer(e, t, n);
	}, e.useRef = function(e) {
		return x.H.useRef(e);
	}, e.useState = function(e) {
		return x.H.useState(e);
	}, e.useSyncExternalStore = function(e, t, n) {
		return x.H.useSyncExternalStore(e, t, n);
	}, e.useTransition = function() {
		return x.H.useTransition();
	}, e.version = "19.3.1";
})), 
// node_modules/react/index.js
u = /* @__PURE__ */ e(((e, t) => {
	t.exports = l();
})), 
// node_modules/scheduler/cjs/scheduler.production.js
d = /* @__PURE__ */ e(((e) => {
	function t(e, t) {
		var n = e.length;
		for (e.push(t); 0 < n;) {
			var r = n - 1 >>> 1, a = e[r];
			if (0 < i(a, t)) e[r] = t, e[n] = a, n = r;
			else break;
		}
	}
	function n(e) {
		return e.length === 0 ? null : e[0];
	}
	function r(e) {
		if (e.length === 0) return null;
		var t = e[0], n = e.pop();
		if (n !== t) {
			e[0] = n;
			for (var r = 0, a = e.length, o = a >>> 1; r < o;) {
				var s = 2 * (r + 1) - 1, c = e[s], l = s + 1, u = e[l];
				if (0 > i(c, n)) l < a && 0 > i(u, c) ? (e[r] = u, e[l] = n, r = l) : (e[r] = c, e[s] = n, r = s);
				else if (l < a && 0 > i(u, n)) e[r] = u, e[l] = n, r = l;
				else break;
			}
		}
		return t;
	}
	function i(e, t) {
		var n = e.sortIndex - t.sortIndex;
		return n === 0 ? e.id - t.id : n;
	}
	if (e.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
		var a = performance;
		e.unstable_now = function() {
			return a.now();
		};
	} else {
		var o = Date, s = o.now();
		e.unstable_now = function() {
			return o.now() - s;
		};
	}
	var c = [], l = [], u = 1, d = null, f = 3, p = !1, m = !1, h = !1, g = !1, _ = typeof setTimeout == "function" ? setTimeout : null, v = typeof clearTimeout == "function" ? clearTimeout : null, y = typeof setImmediate < "u" ? setImmediate : null;
	function b(e) {
		for (var i = n(l); i !== null;) {
			if (i.callback === null) r(l);
			else if (i.startTime <= e) r(l), i.sortIndex = i.expirationTime, t(c, i);
			else break;
			i = n(l);
		}
	}
	function ee(e) {
		if (h = !1, b(e), !m) {
			if (n(c) !== null) m = !0, te || (te = !0, C());
			else {
				var t = n(l);
				t !== null && se(ee, t.startTime - e);
			}
		}
	}
	var te = !1, ne = -1, x = 5, S = -1;
	function re() {
		return g ? !0 : !(e.unstable_now() - S < x);
	}
	function ie() {
		if (g = !1, te) {
			var t = e.unstable_now();
			S = t;
			var i = !0;
			try {
				e: {
					m = !1, h && (h = !1, v(ne), ne = -1), p = !0;
					var a = f;
					try {
						t: {
							for (b(t), d = n(c); d !== null && !(d.expirationTime > t && re());) {
								var o = d.callback;
								if (typeof o == "function") {
									d.callback = null, f = d.priorityLevel;
									var s = o(d.expirationTime <= t);
									if (t = e.unstable_now(), typeof s == "function") {
										d.callback = s, b(t), i = !0;
										break t;
									}
									d === n(c) && r(c), b(t);
								} else r(c);
								d = n(c);
							}
							if (d !== null) i = !0;
							else {
								var u = n(l);
								u !== null && se(ee, u.startTime - t), i = !1;
							}
						}
						break e;
					} finally {
						d = null, f = a, p = !1;
					}
					i = void 0;
				}
			} finally {
				i ? C() : te = !1;
			}
		}
	}
	var C;
	if (typeof y == "function") C = function() {
		y(ie);
	};
	else if (typeof MessageChannel < "u") {
		var ae = new MessageChannel(), oe = ae.port2;
		ae.port1.onmessage = ie, C = function() {
			oe.postMessage(null);
		};
	} else C = function() {
		_(ie, 0);
	};
	function se(t, n) {
		ne = _(function() {
			t(e.unstable_now());
		}, n);
	}
	e.unstable_IdlePriority = 5, e.unstable_ImmediatePriority = 1, e.unstable_LowPriority = 4, e.unstable_NormalPriority = 3, e.unstable_Profiling = null, e.unstable_UserBlockingPriority = 2, e.unstable_cancelCallback = function(e) {
		e.callback = null;
	}, e.unstable_forceFrameRate = function(e) {
		0 > e || 125 < e ? console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported") : x = 0 < e ? Math.floor(1e3 / e) : 5;
	}, e.unstable_getCurrentPriorityLevel = function() {
		return f;
	}, e.unstable_next = function(e) {
		switch (f) {
			case 1:
			case 2:
			case 3:
				var t = 3;
				break;
			default: t = f;
		}
		var n = f;
		f = t;
		try {
			return e();
		} finally {
			f = n;
		}
	}, e.unstable_requestPaint = function() {
		g = !0;
	}, e.unstable_runWithPriority = function(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 3:
			case 4:
			case 5: break;
			default: e = 3;
		}
		var n = f;
		f = e;
		try {
			return t();
		} finally {
			f = n;
		}
	}, e.unstable_scheduleCallback = function(r, i, a) {
		var o = e.unstable_now();
		switch (typeof a == "object" && a ? (a = a.delay, a = typeof a == "number" && 0 < a ? o + a : o) : a = o, r) {
			case 1:
				var s = -1;
				break;
			case 2:
				s = 250;
				break;
			case 5:
				s = 0x3fffffff;
				break;
			case 4:
				s = 1e4;
				break;
			default: s = 5e3;
		}
		return s = a + s, r = {
			id: u++,
			callback: i,
			priorityLevel: r,
			startTime: a,
			expirationTime: s,
			sortIndex: -1
		}, a > o ? (r.sortIndex = a, t(l, r), n(c) === null && r === n(l) && (h ? (v(ne), ne = -1) : h = !0, se(ee, a - o))) : (r.sortIndex = s, t(c, r), m || p || (m = !0, te || (te = !0, C()))), r;
	}, e.unstable_shouldYield = re, e.unstable_wrapCallback = function(e) {
		var t = f;
		return function() {
			var n = f;
			f = t;
			try {
				return e.apply(this, arguments);
			} finally {
				f = n;
			}
		};
	};
})), 
// node_modules/scheduler/index.js
f = /* @__PURE__ */ e(((e, t) => {
	t.exports = d();
})), 
// node_modules/react-dom/cjs/react-dom.production.js
p = /* @__PURE__ */ e(((e) => {
	var t = u();
	function n(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function r() {}
	var i = {
		d: {
			f: r,
			r: function() {
				throw Error(n(522));
			},
			D: r,
			C: r,
			L: r,
			m: r,
			X: r,
			S: r,
			M: r
		},
		p: 0,
		findDOMNode: null
	}, a = Symbol.for("react.portal"), o = Symbol.for("react.recoverable"), s = Symbol.for("react.optimistic_key"), c = t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
	function l(e, t) {
		if (e === "font") return "";
		if (typeof t == "string") return t === "use-credentials" ? t : "";
	}
	e.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = i, e.browser = function(e) {
		return {
			$$typeof: o,
			_reason: e
		};
	}, e.createPortal = function(e, t) {
		var r = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
		if (!t || t.nodeType !== 1 && t.nodeType !== 9 && t.nodeType !== 11) throw Error(n(299));
		return function(e, t, n) {
			var r = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
			return {
				$$typeof: a,
				key: r == null ? null : r === s ? s : "" + r,
				children: e,
				containerInfo: t,
				implementation: n
			};
		}(e, t, null, r);
	}, e.flushSync = function(e) {
		var t = c.T, n = i.p;
		try {
			if (c.T = null, i.p = 2, e) return e();
		} finally {
			c.T = t, i.p = n, i.d.f();
		}
	}, e.preconnect = function(e, t) {
		typeof e == "string" && (t ? (t = t.crossOrigin, t = typeof t == "string" ? t === "use-credentials" ? t : "" : void 0) : t = null, i.d.C(e, t));
	}, e.prefetchDNS = function(e) {
		typeof e == "string" && i.d.D(e);
	}, e.preinit = function(e, t) {
		if (typeof e == "string" && t && typeof t.as == "string") {
			var n = t.as, r = l(n, t.crossOrigin), a = typeof t.integrity == "string" ? t.integrity : void 0, o = typeof t.fetchPriority == "string" ? t.fetchPriority : void 0;
			n === "style" ? i.d.S(e, typeof t.precedence == "string" ? t.precedence : void 0, {
				crossOrigin: r,
				integrity: a,
				fetchPriority: o
			}) : n === "script" && i.d.X(e, {
				crossOrigin: r,
				integrity: a,
				fetchPriority: o,
				nonce: typeof t.nonce == "string" ? t.nonce : void 0
			});
		}
	}, e.preinitModule = function(e, t) {
		if (typeof e == "string") {
			if (typeof t == "object" && t) {
				if (t.as == null || t.as === "script") {
					var n = l(t.as, t.crossOrigin);
					i.d.M(e, {
						crossOrigin: n,
						integrity: typeof t.integrity == "string" ? t.integrity : void 0,
						nonce: typeof t.nonce == "string" ? t.nonce : void 0,
						fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
					});
				}
			} else t ?? i.d.M(e);
		}
	}, e.preload = function(e, t) {
		if (typeof e == "string" && typeof t == "object" && t && typeof t.as == "string") {
			var n = t.as, r = l(n, t.crossOrigin);
			i.d.L(e, n, {
				crossOrigin: r,
				integrity: typeof t.integrity == "string" ? t.integrity : void 0,
				nonce: typeof t.nonce == "string" ? t.nonce : void 0,
				type: typeof t.type == "string" ? t.type : void 0,
				fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0,
				referrerPolicy: typeof t.referrerPolicy == "string" ? t.referrerPolicy : void 0,
				imageSrcSet: typeof t.imageSrcSet == "string" ? t.imageSrcSet : void 0,
				imageSizes: typeof t.imageSizes == "string" ? t.imageSizes : void 0,
				media: typeof t.media == "string" ? t.media : void 0
			});
		}
	}, e.preloadModule = function(e, t) {
		if (typeof e == "string") {
			if (t) {
				var n = l(t.as, t.crossOrigin);
				i.d.m(e, {
					as: typeof t.as == "string" && t.as !== "script" ? t.as : void 0,
					crossOrigin: n,
					integrity: typeof t.integrity == "string" ? t.integrity : void 0,
					nonce: typeof t.nonce == "string" ? t.nonce : void 0,
					fetchPriority: typeof t.fetchPriority == "string" ? t.fetchPriority : void 0
				});
			} else i.d.m(e);
		}
	}, e.requestFormReset = function(e) {
		i.d.r(e);
	}, e.unstable_batchedUpdates = function(e, t) {
		return e(t);
	}, e.useFormState = function(e, t, n) {
		return c.H.useFormState(e, t, n);
	}, e.useFormStatus = function() {
		return c.H.useHostTransitionStatus();
	}, e.version = "19.3.1";
})), 
// node_modules/react-dom/index.js
m = /* @__PURE__ */ e(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = p();
})), 
// node_modules/react-dom/cjs/react-dom-client.production.js
h = /* @__PURE__ */ e(((e) => {
	var t = f(), n = u(), r = m();
	function i(e) {
		var t = "https://react.dev/errors/" + e;
		if (1 < arguments.length) {
			t += "?args[]=" + encodeURIComponent(arguments[1]);
			for (var n = 2; n < arguments.length; n++) t += "&args[]=" + encodeURIComponent(arguments[n]);
		}
		return "Minified React error #" + e + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
	}
	function a(e) {
		for (var t = e, n = t; n && !n.alternate;) (t = n).flags & 4098 && (e = t.return), n = t.return;
		for (; t.return;) t = t.return;
		return t.tag === 3 ? e : null;
	}
	function o(e) {
		if (e.tag === 13) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate) !== null && (t = e.memoizedState), t !== null) return t.dehydrated;
		}
		return null;
	}
	function s(e) {
		if (e.tag === 31) {
			var t = e.memoizedState;
			if (t === null && (e = e.alternate) !== null && (t = e.memoizedState), t !== null) return t.dehydrated;
		}
		return null;
	}
	function c(e) {
		if (a(e) !== e) throw Error(i(188));
	}
	function l(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e;
		for (e = e.child; e !== null;) {
			if ((t = l(e)) !== null) return t;
			e = e.sibling;
		}
		return null;
	}
	function d(e, t, n, r, i, a) {
		for (; e !== null;) {
			if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && n(e, r, i, a) || (e.tag !== 22 || e.memoizedState === null) && (t || e.tag !== 5 && e.tag !== 27) && d(e.child, t, n, r, i, a)) return !0;
			e = e.sibling;
		}
		return !1;
	}
	function p(e) {
		for (e = e.return; e !== null;) {
			if (e.tag === 3 || e.tag === 5 || e.tag === 27) return e;
			e = e.return;
		}
		return null;
	}
	function h(e) {
		var t = !1;
		for (e = e.return; e !== null && (e.tag === 4 && (t = !0), e.tag !== 3 && e.tag !== 5 && e.tag !== 27);) e = e.return;
		return t;
	}
	function g(e) {
		var t = [null, null], n = p(e);
		return n === null || _(t, e, n.child, { foundSelf: !1 }), t;
	}
	function _(e, t, n, r) {
		for (; n !== null;) {
			if (n === t) r.foundSelf = !0;
			else if (n.tag === 5 || n.tag === 27 || n.tag === 6) {
				if (r.foundSelf) return e[1] = n, !0;
				e[0] = n;
			} else if ((n.tag !== 22 || n.memoizedState === null) && _(e, t, n.child, r)) return !0;
			n = n.sibling;
		}
		return !1;
	}
	function v(e) {
		switch (e.tag) {
			case 5:
			case 27:
			case 6: return e.stateNode;
			case 3: return e.stateNode.containerInfo;
			default: throw Error(i(559));
		}
	}
	var y = null, b = null;
	function ee(e, t, n) {
		return e === n || e === t && (y = e, !0);
	}
	function te(e, t, n) {
		return e === n ? (b = e, !1) : e === t && (b !== null && (y = e), !0);
	}
	function ne(e) {
		if (e === null) return null;
		do
			e = e === null ? null : e.return;
		while (e && e.tag !== 5 && e.tag !== 27 && e.tag !== 3);
		return e || null;
	}
	function x(e, t, n) {
		for (var r = 0, i = e; i; i = n(i)) r++;
		i = 0;
		for (var a = t; a; a = n(a)) i++;
		for (; 0 < r - i;) e = n(e), r--;
		for (; 0 < i - r;) t = n(t), i--;
		for (; r--;) {
			if (e === t || t !== null && e === t.alternate) return e;
			e = n(e), t = n(t);
		}
		return null;
	}
	var S = Object.assign, re = Symbol.for("react.element"), ie = Symbol.for("react.transitional.element"), C = Symbol.for("react.portal"), ae = Symbol.for("react.fragment"), oe = Symbol.for("react.strict_mode"), se = Symbol.for("react.profiler"), ce = Symbol.for("react.consumer"), le = Symbol.for("react.context"), ue = Symbol.for("react.forward_ref"), de = Symbol.for("react.suspense"), fe = Symbol.for("react.suspense_list"), pe = Symbol.for("react.memo"), me = Symbol.for("react.lazy"), he = Symbol.for("react.activity"), ge = Symbol.for("react.legacy_hidden"), _e = Symbol.for("react.memo_cache_sentinel"), ve = Symbol.for("react.view_transition"), ye = Symbol.for("react.recoverable"), be = Symbol.iterator;
	function xe(e) {
		return typeof e != "object" || !e ? null : typeof (e = be && e[be] || e["@@iterator"]) == "function" ? e : null;
	}
	var Se = Symbol.for("react.client.reference");
	function Ce(e) {
		if (e == null) return null;
		if (typeof e == "function") return e.$$typeof === Se ? null : e.displayName || e.name || null;
		if (typeof e == "string") return e;
		switch (e) {
			case ae: return "Fragment";
			case se: return "Profiler";
			case oe: return "StrictMode";
			case de: return "Suspense";
			case fe: return "SuspenseList";
			case he: return "Activity";
			case ve: return "ViewTransition";
		}
		if (typeof e == "object") switch (e.$$typeof) {
			case C: return "Portal";
			case le: return e.displayName || "Context";
			case ce: return (e._context.displayName || "Context") + ".Consumer";
			case ue:
				var t = e.render;
				return e = e.displayName, e ||= (e = t.displayName || t.name || "") === "" ? "ForwardRef" : "ForwardRef(" + e + ")";
			case pe: return (t = e.displayName || null) === null ? Ce(e.type) || "Memo" : t;
			case me:
				t = e._payload, e = e._init;
				try {
					return Ce(e(t));
				} catch {}
		}
		return null;
	}
	var we = Array.isArray, w = n.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, T = r.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, Te = {
		pending: !1,
		data: null,
		method: null,
		action: null
	}, Ee = [], et = -1;
	function tt(e) {
		return { current: e };
	}
	function E(e) {
		0 > et || (e.current = Ee[et], Ee[et] = null, et--);
	}
	function D(e, t) {
		et++, Ee[et] = e.current, e.current = t;
	}
	var nt = tt(null), rt = tt(null), O = tt(null), it = tt(null);
	function at(e, t) {
		switch (D(O, t), D(rt, e), D(nt, null), t.nodeType) {
			case 9:
			case 11:
				e = (e = t.documentElement) && (e = e.namespaceURI) ? g6(e) : 0;
				break;
			default: if (e = t.tagName, t = t.namespaceURI) t = g6(t), e = _6(t, e);
			else switch (e) {
				case "svg":
					e = 1;
					break;
				case "math":
					e = 2;
					break;
				default: e = 0;
			}
		}
		E(nt), D(nt, e);
	}
	function k() {
		E(nt), E(rt), E(O);
	}
	function ot(e) {
		var t = e.memoizedState;
		t !== null && (Cx._currentValue = t.memoizedState, D(it, e)), t = nt.current;
		var n = _6(t, e.type);
		t !== n && (D(rt, e), D(nt, n));
	}
	function st(e) {
		rt.current === e && (E(nt), E(rt)), it.current === e && (E(it), Cx._currentValue = Te);
	}
	var ct, lt;
	function ut(e) {
		if (ct === void 0) try {
			throw Error();
		} catch (e) {
			var t = e.stack.trim().match(/\n( *(at )?)/);
			ct = t && t[1] || "", lt = -1 < e.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < e.stack.indexOf("@") ? "@unknown:0:0" : "";
		}
		return "\n" + ct + e + lt;
	}
	var dt = !1;
	function A(e, t) {
		if (!e || dt) return "";
		dt = !0;
		var n = Error.prepareStackTrace;
		Error.prepareStackTrace = void 0;
		try {
			var r = { DetermineComponentFrameRoot: function() {
				try {
					if (t) {
						var n = function() {
							throw Error();
						};
						if (Object.defineProperty(n.prototype, "props", { set: function() {
							throw Error();
						} }), typeof Reflect == "object" && Reflect.construct) {
							try {
								Reflect.construct(n, []);
							} catch (e) {
								var r = e;
							}
							Reflect.construct(e, [], n);
						} else {
							try {
								n.call();
							} catch (e) {
								r = e;
							}
							n = !1;
							try {
								var i = Object.getOwnPropertyDescriptor(e.prototype, "props");
								Object.defineProperty(e.prototype, "props", {
									configurable: !0,
									set: function() {
										throw Error();
									}
								}), n = !0, new e();
							} finally {
								n && (i === void 0 ? delete e.prototype.props : Object.defineProperty(e.prototype, "props", i));
							}
						}
					} else {
						try {
							throw Error();
						} catch (e) {
							r = e;
						}
						(n = e()) && typeof n.catch == "function" && n.catch(function() {});
					}
				} catch (e) {
					if (e && r && typeof e.stack == "string") return [e.stack, r.stack];
				}
				return [null, null];
			} };
			r.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
			var i = Object.getOwnPropertyDescriptor(r.DetermineComponentFrameRoot, "name");
			i && i.configurable && Object.defineProperty(r.DetermineComponentFrameRoot, "name", { value: "DetermineComponentFrameRoot" });
			var a = r.DetermineComponentFrameRoot(), o = a[0], s = a[1];
			if (o && s) {
				var c = o.split("\n"), l = s.split("\n");
				for (i = r = 0; r < c.length && !c[r].includes("DetermineComponentFrameRoot");) r++;
				for (; i < l.length && !l[i].includes("DetermineComponentFrameRoot");) i++;
				if (r === c.length || i === l.length) for (r = c.length - 1, i = l.length - 1; 1 <= r && 0 <= i && c[r] !== l[i];) i--;
				for (; 1 <= r && 0 <= i; r--, i--) if (c[r] !== l[i]) {
					if (r !== 1 || i !== 1) do
						if (r--, i--, 0 > i || c[r] !== l[i]) {
							var u = "\n" + c[r].replace(" at new ", " at ");
							return e.displayName && u.includes("<anonymous>") && (u = u.replace("<anonymous>", e.displayName)), u;
						}
					while (1 <= r && 0 <= i);
					break;
				}
			}
		} finally {
			dt = !1, Error.prepareStackTrace = n;
		}
		return (n = e ? e.displayName || e.name : "") ? ut(n) : "";
	}
	function ft(e, t) {
		switch (e.tag) {
			case 26:
			case 27:
			case 5: return ut(e.type);
			case 16: return ut("Lazy");
			case 13: return e.child !== t && t !== null ? ut("Suspense Fallback") : ut("Suspense");
			case 19: return ut("SuspenseList");
			case 0:
			case 15: return A(e.type, !1);
			case 11: return A(e.type.render, !1);
			case 1: return A(e.type, !0);
			case 31: return ut("Activity");
			case 30: return ut("ViewTransition");
			default: return "";
		}
	}
	function pt(e) {
		try {
			var t = "", n = null;
			do
				t += ft(e, n), n = e, e = e.return;
			while (e);
			return t;
		} catch (e) {
			return "\nError generating stack: " + e.message + "\n" + e.stack;
		}
	}
	var j = Object.prototype.hasOwnProperty, mt = t.unstable_scheduleCallback, ht = t.unstable_cancelCallback, M = t.unstable_shouldYield, gt = t.unstable_requestPaint, _t = t.unstable_now, vt = t.unstable_getCurrentPriorityLevel, yt = t.unstable_ImmediatePriority, bt = t.unstable_UserBlockingPriority, xt = t.unstable_NormalPriority, St = t.unstable_LowPriority, Ct = t.unstable_IdlePriority, wt = t.log, Tt = t.unstable_setDisableYieldValue, N = null, P = null;
	function Et(e) {
		if (typeof wt == "function" && Tt(e), P && typeof P.setStrictMode == "function") try {
			P.setStrictMode(N, e);
		} catch {}
	}
	var en = Math.clz32 ? Math.clz32 : function(e) {
		return (e >>>= 0) == 0 ? 32 : 31 - (tn(e) / nn | 0) | 0;
	}, tn = Math.log, nn = Math.LN2, rn = 256, an = 262144, on = 4194304;
	function sn(e) {
		var t = e & 42;
		if (t !== 0) return t;
		switch (e & -e) {
			case 1: return 1;
			case 2: return 2;
			case 4: return 4;
			case 8: return 8;
			case 16: return 16;
			case 32: return 32;
			case 64: return 64;
			case 128: return 128;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072: return e & -e;
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return e & 3932160;
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432: return e & 62914560;
			case 67108864: return 67108864;
			case 0x8000000: return 0x8000000;
			case 268435456: return 268435456;
			case 536870912: return 536870912;
			case 0x40000000: return 0;
			default: return e;
		}
	}
	function cn(e, t, n) {
		var r = e.pendingLanes;
		if (r === 0) return 0;
		var i = 0, a = e.suspendedLanes, o = e.pingedLanes;
		e = e.warmLanes;
		var s = r & 0x7ffffff;
		return s === 0 ? (s = r & ~a) === 0 ? o === 0 ? n || (n = r & ~e) !== 0 && (i = sn(n)) : i = sn(o) : i = sn(s) : (r = s & ~a) === 0 ? (o &= s) === 0 ? n || (n = s & ~e) !== 0 && (i = sn(n)) : i = sn(o) : i = sn(r), i === 0 ? 0 : t !== 0 && t !== i && (t & a) === 0 && (a = i & -i, n = t & -t, a >= n || a === 32 && n & 4194048) ? t : i;
	}
	function ln(e, t) {
		return (e.pendingLanes & ~(e.suspendedLanes & ~e.pingedLanes) & t) === 0;
	}
	function un(e, t) {
		t & 8 && (t |= t & 32);
		var n = e.entangledLanes;
		if (n !== 0) for (e = e.entanglements, n &= t; 0 < n;) {
			var r = 31 - en(n), i = 1 << r;
			t |= e[r], n &= ~i;
		}
		return t;
	}
	function dn(e, t) {
		switch (e) {
			case 1:
			case 2:
			case 4:
			case 8:
			case 64: return t + 250;
			case 16:
			case 32:
			case 128:
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152: return t + 5e3;
			default: return -1;
		}
	}
	function fn() {
		var e = on;
		return !((on <<= 1) & 62914560) && (on = 4194304), e;
	}
	function pn(e) {
		for (var t = [], n = 0; 31 > n; n++) t.push(e);
		return t;
	}
	function mn(e, t) {
		e.pendingLanes |= t, t !== 268435456 && (e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0);
	}
	function hn(e, t, n) {
		e.pendingLanes |= t, e.suspendedLanes &= ~t;
		var r = 31 - en(t);
		e.entangledLanes |= t, e.entanglements[r] = e.entanglements[r] | 0x40000000 | n & 261930;
	}
	function gn(e, t) {
		var n = e.entangledLanes |= t;
		for (e = e.entanglements; n;) {
			var r = 31 - en(n), i = 1 << r;
			i & t | e[r] & t && (e[r] |= t), n &= ~i;
		}
	}
	function _n(e, t) {
		var n = t & -t;
		return ((n = n & 42 ? 1 : vn(n)) & (e.suspendedLanes | t)) === 0 ? n : 0;
	}
	function vn(e) {
		switch (e) {
			case 2:
				e = 1;
				break;
			case 8:
				e = 4;
				break;
			case 32:
				e = 16;
				break;
			case 256:
			case 512:
			case 1024:
			case 2048:
			case 4096:
			case 8192:
			case 16384:
			case 32768:
			case 65536:
			case 131072:
			case 262144:
			case 524288:
			case 1048576:
			case 2097152:
			case 4194304:
			case 8388608:
			case 16777216:
			case 33554432:
				e = 128;
				break;
			case 268435456:
				e = 0x8000000;
				break;
			default: e = 0;
		}
		return e;
	}
	function yn(e) {
		return e &= -e, 2 < e ? 8 < e ? e & 0x7ffffff ? 32 : 268435456 : 8 : 2;
	}
	function bn() {
		var e = T.p;
		return e === 0 ? (e = window.event) === void 0 ? 32 : u5(e.type) : e;
	}
	function xn(e, t) {
		var n = T.p;
		try {
			return T.p = e, t();
		} finally {
			T.p = n;
		}
	}
	var Sn = Math.random().toString(36).slice(2), Cn = "__reactFiber$" + Sn, wn = "__reactProps$" + Sn, Tn = "__reactContainer$" + Sn, En = "__reactEvents$" + Sn, er = "__reactListeners$" + Sn, tr = "__reactHandles$" + Sn, nr = "__reactResources$" + Sn, rr = "__reactMarker$" + Sn, ir = "__reactLoad$" + Sn;
	function ar(e) {
		delete e[Cn], delete e[wn], delete e[er], delete e[tr];
	}
	function or(e) {
		var t;
		if (t = e[Cn]) return t;
		for (var n = e.parentNode; n;) {
			if (t = n[Tn] || n[Cn]) {
				if (n = t.alternate, t.child !== null || n !== null && n.child !== null) for (e = m8(e); e !== null;) {
					if (n = e[Cn]) return n;
					e = m8(e);
				}
				return t;
			}
			e = n, n = e.parentNode;
		}
		return null;
	}
	function sr(e) {
		if (e = e[Cn] || e[Tn]) {
			var t = e.tag;
			if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3) return e;
		}
		return null;
	}
	function cr(e) {
		var t = e.tag;
		if (t === 5 || t === 26 || t === 27 || t === 6) return e.stateNode;
		throw Error(i(33));
	}
	function lr(e) {
		var t = e[nr];
		return t ||= e[nr] = {
			hoistableStyles: /* @__PURE__ */ new Map(),
			hoistableScripts: /* @__PURE__ */ new Map()
		};
	}
	function ur(e) {
		e[rr] = !0;
	}
	function dr(e) {
		e[ir] = void 0;
	}
	var fr = /* @__PURE__ */ new Set(), pr = {};
	function mr(e, t) {
		hr(e, t), hr(e + "Capture", t);
	}
	function hr(e, t) {
		for (pr[e] = t, e = 0; e < t.length; e++) fr.add(t[e]);
	}
	var gr = RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"), _r = {}, vr = {}, F = !1;
	function yr() {
		var e = F;
		return F = !1, e;
	}
	function br(e, t, n) {
		if (j.call(vr, t) || !j.call(_r, t) && (gr.test(t) ? vr[t] = !0 : (_r[t] = !0, 0))) {
			if (n === null) e.removeAttribute(t);
			else {
				switch (typeof n) {
					case "undefined":
					case "function":
					case "symbol":
						e.removeAttribute(t);
						return;
					case "boolean":
						var r = t.toLowerCase().slice(0, 5);
						if (r !== "data-" && r !== "aria-") {
							e.removeAttribute(t);
							return;
						}
				}
				e.setAttribute(t, n);
			}
		}
	}
	function xr(e, t, n) {
		if (n === null) e.removeAttribute(t);
		else {
			switch (typeof n) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					e.removeAttribute(t);
					return;
			}
			e.setAttribute(t, n);
		}
	}
	function Sr(e, t, n, r) {
		if (r === null) e.removeAttribute(n);
		else {
			switch (typeof r) {
				case "undefined":
				case "function":
				case "symbol":
				case "boolean":
					e.removeAttribute(n);
					return;
			}
			e.setAttributeNS(t, n, r);
		}
	}
	function Cr(e) {
		switch (typeof e) {
			case "bigint":
			case "boolean":
			case "number":
			case "string":
			case "undefined":
			case "object": return e;
			default: return "";
		}
	}
	function wr(e) {
		var t = e.type;
		return (e = e.nodeName) && e.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
	}
	function Tr(e) {
		if (!e._valueTracker) {
			var t = wr(e) ? "checked" : "value";
			e._valueTracker = function(e, t, n) {
				var r = Object.getOwnPropertyDescriptor(e.constructor.prototype, t);
				if (!e.hasOwnProperty(t) && r !== void 0 && typeof r.get == "function" && typeof r.set == "function") {
					var i = r.get, a = r.set;
					return Object.defineProperty(e, t, {
						configurable: !0,
						get: function() {
							return i.call(this);
						},
						set: function(e) {
							n = "" + e, a.call(this, e);
						}
					}), Object.defineProperty(e, t, { enumerable: r.enumerable }), {
						getValue: function() {
							return n;
						},
						setValue: function(e) {
							n = "" + e;
						},
						stopTracking: function() {
							e._valueTracker = null, delete e[t];
						}
					};
				}
			}(e, t, "" + e[t]);
		}
	}
	function Er(e) {
		if (!e) return !1;
		var t = e._valueTracker;
		if (!t) return !0;
		var n = t.getValue(), r = "";
		return e && (r = wr(e) ? e.checked ? "true" : "false" : e.value), (e = r) !== n && (t.setValue(e), !0);
	}
	var ei = /[\n"\\]/g;
	function ti(e) {
		return e.replace(ei, function(e) {
			return "\\" + e.charCodeAt(0).toString(16) + " ";
		});
	}
	function ni(e, t, n, r, i, a, o, s) {
		e.name = "", o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" ? e.type = o : e.removeAttribute("type"), t == null ? o !== "submit" && o !== "reset" || e.removeAttribute("value") : o === "number" ? (t === 0 && e.value === "" || e.value != t) && (e.value = "" + Cr(t)) : e.value !== "" + Cr(t) && (e.value = "" + Cr(t)), t == null ? n == null ? r != null && e.removeAttribute("value") : ii(e, Cr(n)) : o === "number" && e.value == t ? ii(e, Cr(e.value)) : ii(e, Cr(t)), i == null && a != null && (e.defaultChecked = !!a), i != null && (e.checked = i && typeof i != "function" && typeof i != "symbol"), s != null && typeof s != "function" && typeof s != "symbol" && typeof s != "boolean" ? e.name = "" + Cr(s) : e.removeAttribute("name");
	}
	function ri(e, t, n, r, i, a, o, s) {
		if (a != null && typeof a != "function" && typeof a != "symbol" && typeof a != "boolean" && (e.type = a), t != null || n != null) {
			if (!(a !== "submit" && a !== "reset" || t != null)) {
				Tr(e);
				return;
			}
			n = n == null ? "" : "" + Cr(n), t = t == null ? n : "" + Cr(t), s || t === e.value || (e.value = t), e.defaultValue = t;
		}
		r ??= i, r = typeof r != "function" && typeof r != "symbol" && !!r, e.checked = s ? e.checked : !!r, e.defaultChecked = !!r, o != null && typeof o != "function" && typeof o != "symbol" && typeof o != "boolean" && (e.name = o), Tr(e);
	}
	function ii(e, t) {
		e.defaultValue !== "" + t && (e.defaultValue = "" + t);
	}
	function ai(e, t, n, r) {
		if (e = e.options, t) {
			t = {};
			for (var i = 0; i < n.length; i++) t["$" + n[i]] = !0;
			for (n = 0; n < e.length; n++) i = t.hasOwnProperty("$" + e[n].value), e[n].selected !== i && (e[n].selected = i), i && r && (e[n].defaultSelected = !0);
		} else {
			for (n = "" + Cr(n), t = null, i = 0; i < e.length; i++) {
				if (e[i].value === n) {
					e[i].selected = !0, r && (e[i].defaultSelected = !0);
					return;
				}
				t !== null || e[i].disabled || (t = e[i]);
			}
			t !== null && (t.selected = !0);
		}
	}
	function oi(e, t, n) {
		t != null && ((t = "" + Cr(t)) !== e.value && (e.value = t), n == null) ? e.defaultValue !== t && (e.defaultValue = t) : e.defaultValue = n == null ? "" : "" + Cr(n);
	}
	function I(e, t, n, r) {
		if (t == null) {
			if (r != null) {
				if (n != null) throw Error(i(92));
				if (we(r)) {
					if (1 < r.length) throw Error(i(93));
					r = r[0];
				}
				n = r;
			}
			t = n ??= "";
		}
		n = Cr(t), e.defaultValue = n, (r = e.textContent) === n && r !== "" && r !== null && (e.value = r), Tr(e);
	}
	function si(e, t) {
		if (t) {
			var n = e.firstChild;
			if (n && n === e.lastChild && n.nodeType === 3) {
				n.nodeValue = t;
				return;
			}
		}
		e.textContent = t;
	}
	var ci = new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));
	function li(e, t, n) {
		var r = t.indexOf("--") === 0;
		n == null || typeof n == "boolean" || n === "" ? r ? e.setProperty(t, "") : t === "float" ? e.cssFloat = "" : e[t] = "" : r ? e.setProperty(t, n) : typeof n != "number" || n === 0 || ci.has(t) ? t === "float" ? e.cssFloat = n : e[t] = ("" + n).trim() : e[t] = n + "px";
	}
	function ui(e, t, n) {
		if (t != null && typeof t != "object") throw Error(i(62));
		if (e = e.style, n != null) {
			for (var r in n) !n.hasOwnProperty(r) || t != null && t.hasOwnProperty(r) || (r.indexOf("--") === 0 ? e.setProperty(r, "") : r === "float" ? e.cssFloat = "" : e[r] = "", F = !0);
			for (var a in t) r = t[a], t.hasOwnProperty(a) && n[a] !== r && (li(e, a, r), F = !0);
		} else for (var o in t) t.hasOwnProperty(o) && li(e, o, t[o]);
	}
	function di(e) {
		if (e.indexOf("-") === -1) return !1;
		switch (e) {
			case "annotation-xml":
			case "color-profile":
			case "font-face":
			case "font-face-src":
			case "font-face-uri":
			case "font-face-format":
			case "font-face-name":
			case "missing-glyph": return !1;
			default: return !0;
		}
	}
	var fi = /* @__PURE__ */ new Map([
		["acceptCharset", "accept-charset"],
		["htmlFor", "for"],
		["httpEquiv", "http-equiv"],
		["crossOrigin", "crossorigin"],
		["accentHeight", "accent-height"],
		["alignmentBaseline", "alignment-baseline"],
		["arabicForm", "arabic-form"],
		["baselineShift", "baseline-shift"],
		["capHeight", "cap-height"],
		["clipPath", "clip-path"],
		["clipRule", "clip-rule"],
		["colorInterpolation", "color-interpolation"],
		["colorInterpolationFilters", "color-interpolation-filters"],
		["colorProfile", "color-profile"],
		["colorRendering", "color-rendering"],
		["dominantBaseline", "dominant-baseline"],
		["enableBackground", "enable-background"],
		["fillOpacity", "fill-opacity"],
		["fillRule", "fill-rule"],
		["floodColor", "flood-color"],
		["floodOpacity", "flood-opacity"],
		["fontFamily", "font-family"],
		["fontSize", "font-size"],
		["fontSizeAdjust", "font-size-adjust"],
		["fontStretch", "font-stretch"],
		["fontStyle", "font-style"],
		["fontVariant", "font-variant"],
		["fontWeight", "font-weight"],
		["glyphName", "glyph-name"],
		["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
		["glyphOrientationVertical", "glyph-orientation-vertical"],
		["horizAdvX", "horiz-adv-x"],
		["horizOriginX", "horiz-origin-x"],
		["imageRendering", "image-rendering"],
		["letterSpacing", "letter-spacing"],
		["lightingColor", "lighting-color"],
		["markerEnd", "marker-end"],
		["markerMid", "marker-mid"],
		["markerStart", "marker-start"],
		["maskType", "mask-type"],
		["overlinePosition", "overline-position"],
		["overlineThickness", "overline-thickness"],
		["paintOrder", "paint-order"],
		["panose-1", "panose-1"],
		["pointerEvents", "pointer-events"],
		["renderingIntent", "rendering-intent"],
		["shapeRendering", "shape-rendering"],
		["stopColor", "stop-color"],
		["stopOpacity", "stop-opacity"],
		["strikethroughPosition", "strikethrough-position"],
		["strikethroughThickness", "strikethrough-thickness"],
		["strokeDasharray", "stroke-dasharray"],
		["strokeDashoffset", "stroke-dashoffset"],
		["strokeLinecap", "stroke-linecap"],
		["strokeLinejoin", "stroke-linejoin"],
		["strokeMiterlimit", "stroke-miterlimit"],
		["strokeOpacity", "stroke-opacity"],
		["strokeWidth", "stroke-width"],
		["textAnchor", "text-anchor"],
		["textDecoration", "text-decoration"],
		["textRendering", "text-rendering"],
		["transformOrigin", "transform-origin"],
		["underlinePosition", "underline-position"],
		["underlineThickness", "underline-thickness"],
		["unicodeBidi", "unicode-bidi"],
		["unicodeRange", "unicode-range"],
		["unitsPerEm", "units-per-em"],
		["vAlphabetic", "v-alphabetic"],
		["vHanging", "v-hanging"],
		["vIdeographic", "v-ideographic"],
		["vMathematical", "v-mathematical"],
		["vectorEffect", "vector-effect"],
		["vertAdvY", "vert-adv-y"],
		["vertOriginX", "vert-origin-x"],
		["vertOriginY", "vert-origin-y"],
		["wordSpacing", "word-spacing"],
		["writingMode", "writing-mode"],
		["xmlnsXlink", "xmlns:xlink"],
		["xHeight", "x-height"]
	]), pi = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
	function mi(e) {
		return pi.test("" + e) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : e;
	}
	function hi() {}
	var gi = null;
	function _i(e) {
		return (e = e.target || e.srcElement || window).correspondingUseElement && (e = e.correspondingUseElement), e.nodeType === 3 ? e.parentNode : e;
	}
	var vi = null, yi = null;
	function bi(e) {
		var t = sr(e);
		if (t && (e = t.stateNode)) {
			var n = e[wn] || null;
			switch (e = t.stateNode, t.type) {
				case "input":
					if (ni(e, n.value, n.defaultValue, n.defaultValue, n.checked, n.defaultChecked, n.type, n.name), t = n.name, n.type === "radio" && t != null) {
						for (n = e; n.parentNode;) n = n.parentNode;
						for (n = n.querySelectorAll("input[name=\"" + ti("" + t) + "\"][type=\"radio\"]"), t = 0; t < n.length; t++) {
							var r = n[t];
							if (r !== e && r.form === e.form) {
								var a = r[wn] || null;
								if (!a) throw Error(i(90));
								ni(r, a.value, a.defaultValue, a.defaultValue, a.checked, a.defaultChecked, a.type, a.name);
							}
						}
						for (t = 0; t < n.length; t++) (r = n[t]).form === e.form && Er(r);
					}
					break;
				case "textarea":
					oi(e, n.value, n.defaultValue);
					break;
				case "select": (t = n.value) != null && ai(e, !!n.multiple, t, !1);
			}
		}
	}
	var xi = !1;
	function Si(e, t, n) {
		if (xi) return e(t, n);
		xi = !0;
		try {
			return e(t);
		} finally {
			if (xi = !1, (vi !== null || yi !== null) && (w2(), vi && (t = vi, e = yi, yi = vi = null, bi(t), e))) for (t = 0; t < e.length; t++) bi(e[t]);
		}
	}
	function Ci(e, t) {
		var n = e.stateNode;
		if (n === null) return null;
		var r = n[wn] || null;
		if (r === null) return null;
		switch (n = r[t], t) {
			case "onClick":
			case "onClickCapture":
			case "onDoubleClick":
			case "onDoubleClickCapture":
			case "onMouseDown":
			case "onMouseDownCapture":
			case "onMouseMove":
			case "onMouseMoveCapture":
			case "onMouseUp":
			case "onMouseUpCapture":
			case "onMouseEnter":
				(r = !r.disabled) || (e = e.type, r = e !== "button" && e !== "input" && e !== "select" && e !== "textarea"), e = !r;
				break;
			default: e = !1;
		}
		if (e) return null;
		if (n && typeof n != "function") throw Error(i(231, t, typeof n));
		return n;
	}
	var wi = typeof window < "u" && window.document !== void 0 && window.document.createElement !== void 0, Ti = !1;
	if (wi) try {
		var Ei = {};
		Object.defineProperty(Ei, "passive", { get: function() {
			Ti = !0;
		} }), window.addEventListener("test", Ei, Ei), window.removeEventListener("test", Ei, Ei);
	} catch {
		Ti = !1;
	}
	var ea = null, ta = null, na = null;
	function ra() {
		if (na) return na;
		var e, t = ta, n = t.length, r, i = "value" in ea ? ea.value : ea.textContent, a = i.length;
		for (e = 0; e < n && t[e] === i[e]; e++);
		var o = n - e;
		for (r = 1; r <= o && t[n - r] === i[a - r]; r++);
		return na = i.slice(e, 1 < r ? 1 - r : void 0);
	}
	function ia(e) {
		var t = e.keyCode;
		return "charCode" in e ? (e = e.charCode) === 0 && t === 13 && (e = 13) : e = t, e === 10 && (e = 13), 32 <= e || e === 13 ? e : 0;
	}
	function aa() {
		return !0;
	}
	function oa() {
		return !1;
	}
	function sa(e) {
		function t(t, n, r, i, a) {
			for (var o in this._reactName = t, this._targetInst = r, this.type = n, this.nativeEvent = i, this.target = a, this.currentTarget = null, e) e.hasOwnProperty(o) && (t = e[o], this[o] = t ? t(i) : i[o]);
			return this.isDefaultPrevented = (i.defaultPrevented == null ? !1 === i.returnValue : i.defaultPrevented) ? aa : oa, this.isPropagationStopped = oa, this;
		}
		return S(t.prototype, {
			preventDefault: function() {
				this.defaultPrevented = !0;
				var e = this.nativeEvent;
				e && (e.preventDefault ? e.preventDefault() : typeof e.returnValue != "unknown" && (e.returnValue = !1), this.isDefaultPrevented = aa);
			},
			stopPropagation: function() {
				var e = this.nativeEvent;
				e && (e.stopPropagation ? e.stopPropagation() : typeof e.cancelBubble != "unknown" && (e.cancelBubble = !0), this.isPropagationStopped = aa);
			},
			persist: function() {},
			isPersistent: aa
		}), t;
	}
	var ca = {
		eventPhase: 0,
		bubbles: 0,
		cancelable: 0,
		timeStamp: function(e) {
			return e.timeStamp || Date.now();
		},
		defaultPrevented: 0,
		isTrusted: 0
	}, la = sa(ca), ua = S({}, ca, {
		view: 0,
		detail: 0
	}), da = sa(ua), fa, pa, ma, ha = S({}, ua, {
		screenX: 0,
		screenY: 0,
		clientX: 0,
		clientY: 0,
		pageX: 0,
		pageY: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		getModifierState: Ea,
		button: 0,
		buttons: 0,
		relatedTarget: function(e) {
			return e.relatedTarget === void 0 ? e.fromElement === e.srcElement ? e.toElement : e.fromElement : e.relatedTarget;
		},
		movementX: function(e) {
			return "movementX" in e ? e.movementX : (e !== ma && (ma && e.type === "mousemove" ? (fa = e.screenX - ma.screenX, pa = e.screenY - ma.screenY) : pa = fa = 0, ma = e), fa);
		},
		movementY: function(e) {
			return "movementY" in e ? e.movementY : pa;
		}
	}), ga = sa(ha), _a = sa(S({}, ha, { dataTransfer: 0 })), va = sa(S({}, ua, { relatedTarget: 0 })), ya = sa(S({}, ca, {
		animationName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), ba = sa(S({}, ca, { clipboardData: function(e) {
		return "clipboardData" in e ? e.clipboardData : window.clipboardData;
	} })), xa = sa(S({}, ca, { data: 0 })), Sa = {
		Esc: "Escape",
		Spacebar: " ",
		Left: "ArrowLeft",
		Up: "ArrowUp",
		Right: "ArrowRight",
		Down: "ArrowDown",
		Del: "Delete",
		Win: "OS",
		Menu: "ContextMenu",
		Apps: "ContextMenu",
		Scroll: "ScrollLock",
		MozPrintableKey: "Unidentified"
	}, Ca = {
		8: "Backspace",
		9: "Tab",
		12: "Clear",
		13: "Enter",
		16: "Shift",
		17: "Control",
		18: "Alt",
		19: "Pause",
		20: "CapsLock",
		27: "Escape",
		32: " ",
		33: "PageUp",
		34: "PageDown",
		35: "End",
		36: "Home",
		37: "ArrowLeft",
		38: "ArrowUp",
		39: "ArrowRight",
		40: "ArrowDown",
		45: "Insert",
		46: "Delete",
		112: "F1",
		113: "F2",
		114: "F3",
		115: "F4",
		116: "F5",
		117: "F6",
		118: "F7",
		119: "F8",
		120: "F9",
		121: "F10",
		122: "F11",
		123: "F12",
		144: "NumLock",
		145: "ScrollLock",
		224: "Meta"
	}, wa = {
		Alt: "altKey",
		Control: "ctrlKey",
		Meta: "metaKey",
		Shift: "shiftKey"
	};
	function Ta(e) {
		var t = this.nativeEvent;
		return t.getModifierState ? t.getModifierState(e) : (e = wa[e]) ? !!t[e] : !1;
	}
	function Ea() {
		return Ta;
	}
	var eo = sa(S({}, ua, {
		key: function(e) {
			if (e.key) {
				var t = Sa[e.key] || e.key;
				if (t !== "Unidentified") return t;
			}
			return e.type === "keypress" ? (e = ia(e)) === 13 ? "Enter" : String.fromCharCode(e) : e.type === "keydown" || e.type === "keyup" ? Ca[e.keyCode] || "Unidentified" : "";
		},
		code: 0,
		location: 0,
		ctrlKey: 0,
		shiftKey: 0,
		altKey: 0,
		metaKey: 0,
		repeat: 0,
		locale: 0,
		getModifierState: Ea,
		charCode: function(e) {
			return e.type === "keypress" ? ia(e) : 0;
		},
		keyCode: function(e) {
			return e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		},
		which: function(e) {
			return e.type === "keypress" ? ia(e) : e.type === "keydown" || e.type === "keyup" ? e.keyCode : 0;
		}
	})), to = sa(S({}, ha, {
		pointerId: 0,
		width: 0,
		height: 0,
		pressure: 0,
		tangentialPressure: 0,
		tiltX: 0,
		tiltY: 0,
		twist: 0,
		pointerType: 0,
		isPrimary: 0
	})), no = sa(S({}, ca, { submitter: 0 })), ro = sa(S({}, ua, {
		touches: 0,
		targetTouches: 0,
		changedTouches: 0,
		altKey: 0,
		metaKey: 0,
		ctrlKey: 0,
		shiftKey: 0,
		getModifierState: Ea
	})), io = sa(S({}, ca, {
		propertyName: 0,
		elapsedTime: 0,
		pseudoElement: 0
	})), ao = sa(S({}, ha, {
		deltaX: function(e) {
			return "deltaX" in e ? e.deltaX : "wheelDeltaX" in e ? -e.wheelDeltaX : 0;
		},
		deltaY: function(e) {
			return "deltaY" in e ? e.deltaY : "wheelDeltaY" in e ? -e.wheelDeltaY : "wheelDelta" in e ? -e.wheelDelta : 0;
		},
		deltaZ: 0,
		deltaMode: 0
	})), oo = sa(S({}, ca, {
		newState: 0,
		oldState: 0,
		source: 0
	})), so = [
		9,
		13,
		27,
		32
	], co = wi && "CompositionEvent" in window, lo = null;
	wi && "documentMode" in document && (lo = document.documentMode);
	var uo = wi && "TextEvent" in window && !lo, fo = wi && (!co || lo && 8 < lo && 11 >= lo), po = " ", mo = !1;
	function ho(e, t) {
		switch (e) {
			case "keyup": return so.indexOf(t.keyCode) !== -1;
			case "keydown": return t.keyCode !== 229;
			case "keypress":
			case "mousedown":
			case "focusout": return !0;
			default: return !1;
		}
	}
	function go(e) {
		return typeof (e = e.detail) == "object" && "data" in e ? e.data : null;
	}
	var _o = !1, vo = {
		color: !0,
		date: !0,
		datetime: !0,
		"datetime-local": !0,
		email: !0,
		month: !0,
		number: !0,
		password: !0,
		range: !0,
		search: !0,
		tel: !0,
		text: !0,
		time: !0,
		url: !0,
		week: !0
	};
	function yo(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t === "input" ? !!vo[e.type] : t === "textarea";
	}
	function bo(e, t, n, r) {
		vi ? yi ? yi.push(r) : yi = [r] : vi = r, t = t6(t, "onChange"), 0 < t.length && (n = new la("onChange", "change", null, n, r), e.push({
			event: n,
			listeners: t
		}));
	}
	var xo = null, So = null;
	function Co(e) {
		x3(e, 0);
	}
	function wo(e) {
		if (Er(cr(e))) return e;
	}
	function To(e, t) {
		if (e === "change") return t;
	}
	var Eo = !1;
	if (wi) {
		var es;
		if (wi) {
			var ts = "oninput" in document;
			if (!ts) {
				var ns = document.createElement("div");
				ns.setAttribute("oninput", "return;"), ts = typeof ns.oninput == "function";
			}
			es = ts;
		} else es = !1;
		Eo = es && (!document.documentMode || 9 < document.documentMode);
	}
	function rs() {
		xo && (xo.detachEvent("onpropertychange", is), So = xo = null);
	}
	function is(e) {
		if (e.propertyName === "value" && wo(So)) {
			var t = [];
			bo(t, So, e, _i(e)), Si(Co, t);
		}
	}
	function as(e, t, n) {
		e === "focusin" ? (rs(), xo = t, So = n, xo.attachEvent("onpropertychange", is)) : e === "focusout" && rs();
	}
	function os(e) {
		if (e === "selectionchange" || e === "keyup" || e === "keydown") return wo(So);
	}
	function ss(e, t) {
		if (e === "click") return wo(t);
	}
	function cs(e, t) {
		if (e === "input" || e === "change") return wo(t);
	}
	var ls = typeof Object.is == "function" ? Object.is : function(e, t) {
		return e === t && (e !== 0 || 1 / e == 1 / t) || e !== e && t !== t;
	};
	function us(e, t) {
		if (ls(e, t)) return !0;
		if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
		var n = Object.keys(e), r = Object.keys(t);
		if (n.length !== r.length) return !1;
		for (r = 0; r < n.length; r++) {
			var i = n[r];
			if (!j.call(t, i) || !ls(e[i], t[i])) return !1;
		}
		return !0;
	}
	function ds(e) {
		if ((e ||= typeof document < "u" ? document : void 0) === void 0) return null;
		try {
			return e.activeElement || e.body;
		} catch {
			return e.body;
		}
	}
	function fs(e) {
		for (; e && e.firstChild;) e = e.firstChild;
		return e;
	}
	function ps(e, t) {
		var n = fs(e);
		e = 0;
		for (var r; n;) {
			if (n.nodeType === 3) {
				if (r = e + n.textContent.length, e <= t && r >= t) return {
					node: n,
					offset: t - e
				};
				e = r;
			}
			e: {
				for (; n;) {
					if (n.nextSibling) {
						n = n.nextSibling;
						break e;
					}
					n = n.parentNode;
				}
				n = void 0;
			}
			n = fs(n);
		}
	}
	function ms(e, t) {
		return e && t ? e === t ? !0 : e && e.nodeType === 3 ? !1 : t && t.nodeType === 3 ? ms(e, t.parentNode) : "contains" in e ? e.contains(t) : e.compareDocumentPosition ? !!(e.compareDocumentPosition(t) & 16) : !1 : !1;
	}
	function hs(e) {
		e = e != null && e.ownerDocument != null && e.ownerDocument.defaultView != null ? e.ownerDocument.defaultView : window;
		for (var t = ds(e.document); t instanceof e.HTMLIFrameElement;) {
			try {
				var n = typeof t.contentWindow.location.href == "string";
			} catch {
				n = !1;
			}
			if (n) e = t.contentWindow;
			else break;
			t = ds(e.document);
		}
		return t;
	}
	function L(e) {
		var t = e && e.nodeName && e.nodeName.toLowerCase();
		return t && (t === "input" && (e.type === "text" || e.type === "search" || e.type === "tel" || e.type === "url" || e.type === "password") || t === "textarea" || e.contentEditable === "true");
	}
	var gs = wi && "documentMode" in document && 11 >= document.documentMode, _s = null, vs = null, ys = null, bs = !1;
	function xs(e, t, n) {
		var r = n.window === n ? n.document : n.nodeType === 9 ? n : n.ownerDocument;
		bs || _s == null || _s !== ds(r) || (r = _s, "selectionStart" in r && L(r) ? r = {
			start: r.selectionStart,
			end: r.selectionEnd
		} : (r = (r.ownerDocument && r.ownerDocument.defaultView || window).getSelection(), r = {
			anchorNode: r.anchorNode,
			anchorOffset: r.anchorOffset,
			focusNode: r.focusNode,
			focusOffset: r.focusOffset
		}), ys && us(ys, r) || (ys = r, r = t6(vs, "onSelect"), 0 < r.length && (t = new la("onSelect", "select", null, t, n), e.push({
			event: t,
			listeners: r
		}), t.target = _s)));
	}
	function Ss(e, t) {
		var n = {};
		return n[e.toLowerCase()] = t.toLowerCase(), n["Webkit" + e] = "webkit" + t, n["Moz" + e] = "moz" + t, n;
	}
	var Cs = {
		animationend: Ss("Animation", "AnimationEnd"),
		animationiteration: Ss("Animation", "AnimationIteration"),
		animationstart: Ss("Animation", "AnimationStart"),
		transitionrun: Ss("Transition", "TransitionRun"),
		transitionstart: Ss("Transition", "TransitionStart"),
		transitioncancel: Ss("Transition", "TransitionCancel"),
		transitionend: Ss("Transition", "TransitionEnd")
	}, ws = {}, Ts = {};
	wi && (Ts = document.createElement("div").style, "AnimationEvent" in window || (delete Cs.animationend.animation, delete Cs.animationiteration.animation, delete Cs.animationstart.animation), "TransitionEvent" in window || delete Cs.transitionend.transition);
	function Es(e) {
		if (ws[e]) return ws[e];
		if (!Cs[e]) return e;
		var t = Cs[e], n;
		for (n in t) if (t.hasOwnProperty(n) && n in Ts) return ws[e] = t[n];
		return e;
	}
	var ec = Es("animationend"), tc = Es("animationiteration"), nc = Es("animationstart"), rc = Es("transitionrun"), ic = Es("transitionstart"), ac = Es("transitioncancel"), oc = Es("transitionend"), sc = /* @__PURE__ */ new Map(), cc = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");
	cc.push("scrollEnd");
	function lc(e, t) {
		sc.set(e, t), mr(t, [e]);
	}
	var uc = 0;
	function dc(e, t) {
		if (e.name != null && e.name !== "auto") return e.name;
		if (t.autoName !== null) return t.autoName;
		e = a2.identifierPrefix;
		var n = uc++;
		return e = "_" + e + "t_" + n.toString(32) + "_", t.autoName = e;
	}
	function fc(e) {
		if (e == null || typeof e == "string") return e;
		var t = null, n = p2;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = e[n[r]];
			if (i != null) {
				if (i === "none") return "none";
				t = t == null ? i : t + (" " + i);
			}
		}
		return t ?? e.default;
	}
	function pc(e, t) {
		return e = fc(e), (t = fc(t)) == null ? e === "auto" ? null : e : t === "auto" ? null : t;
	}
	var mc = typeof reportError == "function" ? reportError : function(e) {
		if (typeof window == "object" && typeof window.ErrorEvent == "function") {
			var t = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: typeof e == "object" && e && typeof e.message == "string" ? String(e.message) : String(e),
				error: e
			});
			if (!window.dispatchEvent(t)) return;
		} else if (typeof process == "object" && typeof process.emit == "function") {
			process.emit("uncaughtException", e);
			return;
		}
		console.error(e);
	}, hc = [], gc = 0, _c = 0;
	function vc() {
		for (var e = gc, t = _c = gc = 0; t < e;) {
			var n = hc[t];
			hc[t++] = null;
			var r = hc[t];
			hc[t++] = null;
			var i = hc[t];
			hc[t++] = null;
			var a = hc[t];
			if (hc[t++] = null, r !== null && i !== null) {
				var o = r.pending;
				o === null ? i.next = i : (i.next = o.next, o.next = i), r.pending = i;
			}
			a !== 0 && Sc(n, i, a);
		}
	}
	function yc(e, t, n, r) {
		hc[gc++] = e, hc[gc++] = t, hc[gc++] = n, hc[gc++] = r, _c |= r, e.lanes |= r, (e = e.alternate) !== null && (e.lanes |= r);
	}
	function bc(e, t, n, r) {
		return yc(e, t, n, r), Cc(e);
	}
	function xc(e, t) {
		return yc(e, null, null, t), Cc(e);
	}
	function Sc(e, t, n) {
		e.lanes |= n;
		var r = e.alternate;
		r !== null && (r.lanes |= n);
		for (var i = !1, a = e.return; a !== null;) a.childLanes |= n, (r = a.alternate) !== null && (r.childLanes |= n), a.tag === 22 && ((e = a.stateNode) === null || e._visibility & 1 || (i = !0)), e = a, a = a.return;
		return e.tag === 3 ? (a = e.stateNode, i && t !== null && (i = 31 - en(n), e = a.hiddenUpdates, (r = e[i]) === null ? e[i] = [t] : r.push(t), t.lane = n | 536870912), a) : null;
	}
	function Cc(e) {
		if (50 < m2) throw m2 = 0, h2 = null, Error(i(185));
		for (var t = e.return; t !== null;) e = t, t = e.return;
		return e.tag === 3 ? e.stateNode : null;
	}
	var wc = {};
	function Tc(e, t, n, r) {
		this.tag = e, this.key = n, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = r, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
	}
	function Ec(e, t, n, r) {
		return new Tc(e, t, n, r);
	}
	function el(e) {
		return !(!(e = e.prototype) || !e.isReactComponent);
	}
	function tl(e, t) {
		var n = e.alternate;
		return n === null ? (n = Ec(e.tag, t, e.key, e.mode), n.elementType = e.elementType, n.type = e.type, n.stateNode = e.stateNode, n.alternate = e, e.alternate = n) : (n.pendingProps = t, n.type = e.type, n.flags = 0, n.subtreeFlags = 0, n.deletions = null), n.flags = e.flags & 0x47f00000, n.childLanes = e.childLanes, n.lanes = e.lanes, n.child = e.child, n.memoizedProps = e.memoizedProps, n.memoizedState = e.memoizedState, n.updateQueue = e.updateQueue, t = e.dependencies, n.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}, n.sibling = e.sibling, n.index = e.index, n.ref = e.ref, n.refCleanup = e.refCleanup, n;
	}
	function nl(e, t) {
		e.flags &= 0x47f00002;
		var n = e.alternate;
		return n === null ? (e.childLanes = 0, e.lanes = t, e.child = null, e.subtreeFlags = 0, e.memoizedProps = null, e.memoizedState = null, e.updateQueue = null, e.dependencies = null, e.stateNode = null) : (e.childLanes = n.childLanes, e.lanes = n.lanes, e.child = n.child, e.subtreeFlags = 0, e.deletions = null, e.memoizedProps = n.memoizedProps, e.memoizedState = n.memoizedState, e.updateQueue = n.updateQueue, e.type = n.type, t = n.dependencies, e.dependencies = t === null ? null : {
			lanes: t.lanes,
			firstContext: t.firstContext
		}), e;
	}
	function rl(e, t, n, r, a, o) {
		var s = 0;
		if (typeof (r = e) == "function") el(r) && (s = 1);
		else if (typeof r == "string") s = function(e, t, n) {
			if (n === 1 || t.itemProp != null) return !1;
			switch (e) {
				case "meta":
				case "title": return !0;
				case "style":
					if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "") break;
					return !0;
				case "link":
					if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError) break;
					return t.rel !== "stylesheet" || (e = t.disabled, typeof t.precedence == "string" && e == null);
				case "script": if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string") return !0;
			}
			return !1;
		}(e, n, nt.current) ? 26 : e === "html" || e === "head" || e === "body" ? 27 : 5;
		else e: switch (r) {
			case he: return e = Ec(31, n, t, a), e.elementType = he, e.lanes = o, e;
			case ae: return il(n.children, a, o, t);
			case oe:
				s = 8, a |= 24;
				break;
			case se: return e = Ec(12, n, t, a | 2), e.elementType = se, e.lanes = o, e;
			case de: return e = Ec(13, n, t, a), e.elementType = de, e.lanes = o, e;
			case fe: return e = Ec(19, n, t, a), e.elementType = fe, e.lanes = o, e;
			case ge:
			case ve: return e = a | 32, e = Ec(30, n, t, e), e.elementType = ve, e.lanes = o, e.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}, e;
			default:
				if (typeof r == "object" && r) switch (r.$$typeof) {
					case le:
						s = 10;
						break e;
					case ce:
						s = 9;
						break e;
					case ue:
						s = 11;
						break e;
					case pe:
						s = 14;
						break e;
					case me:
						s = 16, r = null;
						break e;
				}
				s = 29, n = Error(i(130, e === null ? "null" : typeof e, "")), r = null;
		}
		return t = Ec(s, n, t, a), t.elementType = e, t.type = r, t.lanes = o, t;
	}
	function il(e, t, n, r) {
		return e = Ec(7, e, r, t), e.lanes = n, e;
	}
	function al(e, t, n) {
		return e = Ec(6, e, null, t), e.lanes = n, e;
	}
	function ol(e) {
		var t = Ec(18, null, null, 0);
		return t.stateNode = e, t;
	}
	function sl(e, t, n) {
		return t = Ec(4, e.children === null ? [] : e.children, e.key, t), t.lanes = n, t.stateNode = {
			containerInfo: e.containerInfo,
			pendingChildren: null,
			implementation: e.implementation
		}, t;
	}
	var cl = /* @__PURE__ */ new WeakMap();
	function ll(e, t) {
		if (typeof e == "object" && e) {
			var n = cl.get(e);
			return n === void 0 ? (t = {
				value: e,
				source: t,
				stack: pt(t)
			}, cl.set(e, t), t) : n;
		}
		return {
			value: e,
			source: t,
			stack: pt(t)
		};
	}
	var ul = [], dl = 0, fl = null, pl = 0, ml = [], hl = 0, gl = null, _l = 1, vl = "";
	function yl(e, t) {
		ul[dl++] = pl, ul[dl++] = fl, fl = e, pl = t;
	}
	function bl(e, t, n) {
		ml[hl++] = _l, ml[hl++] = vl, ml[hl++] = gl, gl = e;
		var r = _l;
		e = vl;
		var i = 32 - en(r) - 1;
		r &= ~(1 << i), n += 1;
		var a = 32 - en(t) + i;
		if (30 < a) {
			var o = i - i % 5;
			a = (r & (1 << o) - 1).toString(32), r >>= o, i -= o, _l = 1 << 32 - en(t) + i | n << i | r, vl = a + e;
		} else _l = 1 << a | n << i | r, vl = e;
	}
	function xl(e) {
		e.return !== null && (yl(e, 1), bl(e, 1, 0));
	}
	function Sl(e) {
		for (; e === fl;) fl = ul[--dl], ul[dl] = null, pl = ul[--dl], ul[dl] = null;
		for (; e === gl;) gl = ml[--hl], ml[hl] = null, vl = ml[--hl], ml[hl] = null, _l = ml[--hl], ml[hl] = null;
	}
	function Cl(e, t) {
		ml[hl++] = _l, ml[hl++] = vl, ml[hl++] = gl, _l = t.id, vl = t.overflow, gl = e;
	}
	var wl = null, Tl = null, R = !1, El = null, eu = !1, tu = Error(i(519));
	function nu(e) {
		throw cu(ll(Error(i(418, 1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML", "")), e)), tu;
	}
	function ru(e) {
		var t = e.stateNode, n = e.type, r = e.memoizedProps;
		switch (t[Cn] = e, t[wn] = r, n) {
			case "dialog":
				Q("cancel", t), Q("close", t);
				break;
			case "iframe":
			case "object":
			case "embed":
				Q("load", t);
				break;
			case "video":
			case "audio":
				for (n = 0; n < y3.length; n++) Q(y3[n], t);
				break;
			case "source":
				Q("error", t);
				break;
			case "img":
			case "image":
			case "link":
				Q("error", t), Q("load", t);
				break;
			case "details":
				Q("toggle", t);
				break;
			case "input":
				Q("invalid", t), ri(t, r.value, r.defaultValue, r.checked, r.defaultChecked, r.type, r.name, !0);
				break;
			case "select":
				Q("invalid", t);
				break;
			case "textarea": Q("invalid", t), I(t, r.value, r.defaultValue, r.children);
		}
		typeof (n = r.children) != "string" && typeof n != "number" && typeof n != "bigint" || t.textContent === "" + n || !0 === r.suppressHydrationWarning || s6(t.textContent, n) ? (r.popover != null && (Q("beforetoggle", t), Q("toggle", t)), r.onScroll != null && Q("scroll", t), r.onScrollEnd != null && Q("scrollend", t), r.onClick != null && (t.onclick = hi), t = !0) : t = !1, t || nu(e, !0);
	}
	function iu(e) {
		for (wl = e.return; wl;) switch (wl.tag) {
			case 5:
			case 31:
			case 13:
				eu = !1;
				return;
			case 27:
			case 3:
				eu = !0;
				return;
			default: wl = wl.return;
		}
	}
	function au(e) {
		if (e !== wl) return !1;
		if (!R) return iu(e), R = !0, !1;
		var t = e.tag, n;
		if ((n = t !== 3 && t !== 27) && ((n = t === 5) && (n = e.type, n = n === "form" || n === "button" || y6(e.type, e.memoizedProps)), n = !n), n && Tl && nu(e), iu(e), t === 13) {
			if (e = e.memoizedState, !(e = e === null ? null : e.dehydrated)) throw Error(i(317));
			Tl = p8(e);
		} else if (t === 31) {
			if (e = e.memoizedState, !(e = e === null ? null : e.dehydrated)) throw Error(i(317));
			Tl = p8(e);
		} else t === 27 ? (t = Tl, eb(e.type) ? (e = f8, f8 = null, Tl = e) : Tl = t) : Tl = wl ? d8(e.stateNode.nextSibling) : null;
		return !0;
	}
	function ou() {
		Tl = wl = null, R = !1;
	}
	function su() {
		var e = El;
		return e !== null && (wy === null ? wy = e : wy.push.apply(wy, e), El = null), e;
	}
	function cu(e) {
		El === null ? El = [e] : El.push(e);
	}
	var lu = tt(null), uu = null, du = null;
	function fu(e, t, n) {
		D(lu, t._currentValue), t._currentValue = n;
	}
	function pu(e) {
		e._currentValue = lu.current, E(lu);
	}
	function mu(e, t, n) {
		for (; e !== null;) {
			var r = e.alternate;
			if ((e.childLanes & t) === t ? r !== null && (r.childLanes & t) !== t && (r.childLanes |= t) : (e.childLanes |= t, r !== null && (r.childLanes |= t)), e === n) break;
			e = e.return;
		}
	}
	function hu(e, t, n, r) {
		var a = e.child;
		for (a !== null && (a.return = e); a !== null;) {
			var o = a.dependencies;
			if (o !== null) {
				var s = a.child;
				o = o.firstContext;
				e: for (; o !== null;) {
					var c = o;
					o = a;
					for (var l = 0; l < t.length; l++) if (c.context === t[l]) {
						o.lanes |= n, (c = o.alternate) !== null && (c.lanes |= n), mu(o.return, n, e), r || (s = null);
						break e;
					}
					o = c.next;
				}
			} else if (a.tag === 18) {
				if ((s = a.return) === null) throw Error(i(341));
				s.lanes |= n, (o = s.alternate) !== null && (o.lanes |= n), mu(s, n, e), s = null;
			} else a.tag === 13 && a.memoizedState !== null && a.memoizedState.dehydrated === null ? (a.lanes |= n, (s = a.alternate) !== null && (s.lanes |= n), mu(a.return, n, e), s = a.child, s = s === null ? null : s.sibling) : s = a.child;
			if (s !== null) s.return = a;
			else for (s = a; s !== null;) {
				if (s === e) {
					s = null;
					break;
				}
				if ((a = s.sibling) !== null) {
					a.return = s.return, s = a;
					break;
				}
				s = s.return;
			}
			a = s;
		}
	}
	function gu(e, t, n, r) {
		e = null;
		for (var a = t, o = !1; a !== null;) {
			if (!o) {
				if (a.flags & 524288) o = !0;
				else if (a.flags & 262144) break;
			}
			if (a.tag === 10) {
				var s = a.alternate;
				if (s === null) throw Error(i(387));
				if ((s = s.memoizedProps) !== null) {
					var c = a.type;
					ls(a.pendingProps.value, s.value) || (e === null ? e = [c] : e.push(c));
				}
			} else if (a === it.current) {
				if ((s = a.alternate) === null) throw Error(i(387));
				s.memoizedState.memoizedState !== a.memoizedState.memoizedState && (e === null ? e = [Cx] : e.push(Cx));
			}
			a = a.return;
		}
		return e !== null && hu(t, e, n, r), t.flags |= 262144, e !== null;
	}
	function z(e) {
		for (e = e.firstContext; e !== null;) {
			if (!ls(e.context._currentValue, e.memoizedValue)) return !0;
			e = e.next;
		}
		return !1;
	}
	function _u(e) {
		uu = e, du = null, (e = e.dependencies) !== null && (e.firstContext = null);
	}
	function vu(e) {
		return bu(uu, e);
	}
	function yu(e, t) {
		return uu === null && _u(e), bu(e, t);
	}
	function bu(e, t) {
		var n = t._currentValue;
		if (t = {
			context: t,
			memoizedValue: n,
			next: null
		}, du === null) {
			if (e === null) throw Error(i(308));
			du = t, e.dependencies = {
				lanes: 0,
				firstContext: t
			}, e.flags |= 524288;
		} else du = du.next = t;
		return n;
	}
	var xu = typeof AbortController < "u" ? AbortController : function() {
		var e = [], t = this.signal = {
			aborted: !1,
			addEventListener: function(t, n) {
				e.push(n);
			}
		};
		this.abort = function() {
			t.aborted = !0, e.forEach(function(e) {
				return e();
			});
		};
	}, Su = t.unstable_scheduleCallback, Cu = t.unstable_NormalPriority, B = {
		$$typeof: le,
		Consumer: null,
		Provider: null,
		_currentValue: null,
		_currentValue2: null,
		_threadCount: 0
	};
	function wu() {
		return {
			controller: new xu(),
			data: /* @__PURE__ */ new Map(),
			refCount: 0
		};
	}
	function Tu(e) {
		e.refCount--, e.refCount === 0 && Su(Cu, function() {
			e.controller.abort();
		});
	}
	function Eu(e, t) {
		if (e.pendingLanes & 4194048) {
			var n = e.transitionTypes;
			for (n === null && (n = e.transitionTypes = []), e = 0; e < t.length; e++) {
				var r = t[e];
				n.indexOf(r) === -1 && n.push(r);
			}
		}
	}
	var ed = null, V = null, td = 0, nd = 0, rd = null;
	function id() {
		if (--td === 0 && (ed = null, V !== null)) {
			rd !== null && (rd.status = "fulfilled");
			var e = V;
			V = null, nd = 0, rd = null;
			for (var t = 0; t < e.length; t++) (0, e[t])();
		}
	}
	function ad(e, t) {
		var n = [], r = {
			status: "pending",
			value: null,
			reason: null,
			then: function(e) {
				n.push(e);
			}
		};
		return e.then(function() {
			r.status = "fulfilled", r.value = t;
			for (var e = 0; e < n.length; e++) (0, n[e])(t);
		}, function(e) {
			for (r.status = "rejected", r.reason = e, e = 0; e < n.length; e++) (0, n[e])(void 0);
		}), r;
	}
	var od = w.S;
	w.S = function(e, t) {
		if (e2 = _t(), typeof t == "object" && t && typeof t.then == "function" && function(e, t) {
			if (V === null) {
				var n = V = [];
				td = 0, nd = h3(), rd = {
					status: "pending",
					value: void 0,
					then: function(e) {
						n.push(e);
					}
				};
			}
			return td++, t.then(id, id), t;
		}(e, t), ed !== null) for (var n = n3; n !== null;) Eu(n, ed), n = n.next;
		if ((n = e.types) !== null) {
			for (var r = n3; r !== null;) Eu(r, n), r = r.next;
			if (nd !== 0) {
				(r = ed) === null && (r = ed = []);
				for (var i = 0; i < n.length; i++) {
					var a = n[i];
					r.indexOf(a) === -1 && r.push(a);
				}
			}
		}
		od !== null && od(e, t);
	};
	var sd = tt(null);
	function cd() {
		var e = sd.current;
		return e === null ? dy.pooledCache : e;
	}
	function H(e, t) {
		t === null ? D(sd, sd.current) : D(sd, t.pool);
	}
	function ld() {
		var e = cd();
		return e === null ? null : {
			parent: B._currentValue,
			pool: e
		};
	}
	var ud = Error(i(460)), dd = Error(i(474)), U = Error(i(542)), fd = { then: function() {} };
	function pd(e) {
		return (e = e.status) === "fulfilled" || e === "rejected";
	}
	function md(e, t, n) {
		switch ((n = e[n]) === void 0 ? e.push(t) : n !== t && (t.then(hi, hi), t = n), t.status) {
			case "fulfilled": return t.value;
			case "rejected": throw e = t.reason, vd(e), e === void 0 && !("reason" in t) ? Error(i(600)) : e;
			default:
				if (typeof t.status == "string") t.then(hi, hi);
				else {
					if ((e = dy) !== null && 100 < e.shellSuspendCounter) throw Error(i(482));
					e = t, e.status = "pending", e.then(function(e) {
						if (t.status === "pending") {
							var n = t;
							n.status = "fulfilled", n.value = e;
						}
					}, function(e) {
						if (t.status === "pending") {
							var n = t;
							n.status = "rejected", n.reason = e;
						}
					});
				}
				switch (t.status) {
					case "fulfilled": return t.value;
					case "rejected": throw e = t.reason, vd(e), e;
				}
				throw gd = t, ud;
		}
	}
	function hd(e) {
		try {
			return (0, e._init)(e._payload);
		} catch (e) {
			throw typeof e == "object" && e && typeof e.then == "function" ? (gd = e, ud) : e;
		}
	}
	var gd = null;
	function _d() {
		if (gd === null) throw Error(i(459));
		var e = gd;
		return gd = null, e;
	}
	function vd(e) {
		if (e === ud || e === U) throw Error(i(483));
	}
	var yd = null, bd = 0;
	function xd(e) {
		var t = bd;
		return bd += 1, yd === null && (yd = []), md(yd, e, t);
	}
	function Sd(e, t) {
		t = t.props.ref, e.ref = t === void 0 ? null : t;
	}
	function Cd(e, t) {
		throw t.$$typeof === re ? Error(i(525)) : (e = Object.prototype.toString.call(t), Error(i(31, e === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : e)));
	}
	function wd(e) {
		function t(t, n) {
			if (e) {
				var r = t.deletions;
				r === null ? (t.deletions = [n], t.flags |= 16) : r.push(n);
			}
		}
		function n(n, r) {
			if (!e) return null;
			for (; r !== null;) t(n, r), r = r.sibling;
			return null;
		}
		function r(e) {
			for (var t = /* @__PURE__ */ new Map(); e !== null;) e.key === null ? t.set(e.index, e) : t.set(e.key, e), e = e.sibling;
			return t;
		}
		function a(e, t) {
			return e = tl(e, t), e.index = 0, e.sibling = null, e;
		}
		function o(t, n, r) {
			return t.index = r, e ? (r = t.alternate) === null ? (t.flags |= 0x8000002, n) : (r = r.index) < n ? (t.flags |= 2, n) : r : (t.flags |= 1048576, n);
		}
		function s(t) {
			return e && t.alternate === null && (t.flags |= 0x8000002), t;
		}
		function c(e, t, n, r) {
			return t = t === null || t.tag !== 6 ? al(n, e.mode, r) : a(t, n), t.return = e, t;
		}
		function l(e, t, n, r) {
			var i = n.type;
			return i === ae ? (e = d(e, t, n.props.children, r, n.key), Sd(e, n), e) : (t = t !== null && (t.elementType === i || typeof i == "object" && i && i.$$typeof === me && hd(i) === t.type) ? a(t, n.props) : rl(n.type, n.key, n.props, null, e.mode, r), Sd(t, n), t.return = e, t);
		}
		function u(e, t, n, r) {
			return t = t === null || t.tag !== 4 || t.stateNode.containerInfo !== n.containerInfo || t.stateNode.implementation !== n.implementation ? sl(n, e.mode, r) : a(t, n.children || []), t.return = e, t;
		}
		function d(e, t, n, r, i) {
			return t = t === null || t.tag !== 7 ? il(n, e.mode, r, i) : a(t, n), t.return = e, t;
		}
		function f(e, t, n) {
			if (typeof t == "string" && t !== "" || typeof t == "number" || typeof t == "bigint") return t = al("" + t, e.mode, n), t.return = e, t;
			if (typeof t == "object" && t) {
				switch (t.$$typeof) {
					case ie: return n = rl(t.type, t.key, t.props, null, e.mode, n), Sd(n, t), n.return = e, n;
					case C: return t = sl(t, e.mode, n), t.return = e, t;
					case me: return t = hd(t), f(e, t, n);
				}
				if (we(t) || xe(t)) return t = il(t, e.mode, n, null), t.return = e, t;
				if (typeof t.then == "function") return f(e, xd(t), n);
				if (t.$$typeof === le) return f(e, yu(e, t), n);
				Cd(e, t);
			}
			return null;
		}
		function p(e, t, n, r) {
			var i = t === null ? null : t.key;
			if (typeof n == "string" && n !== "" || typeof n == "number" || typeof n == "bigint") return i === null ? c(e, t, "" + n, r) : null;
			if (typeof n == "object" && n) {
				switch (n.$$typeof) {
					case ie: return n.key === i ? l(e, t, n, r) : null;
					case C: return n.key === i ? u(e, t, n, r) : null;
					case me: return n = hd(n), p(e, t, n, r);
				}
				if (we(n) || xe(n)) return i === null ? d(e, t, n, r, null) : null;
				if (typeof n.then == "function") return p(e, t, xd(n), r);
				if (n.$$typeof === le) return p(e, t, yu(e, n), r);
				Cd(e, n);
			}
			return null;
		}
		function m(e, t, n, r, i) {
			if (typeof r == "string" && r !== "" || typeof r == "number" || typeof r == "bigint") return e = e.get(n) || null, c(t, e, "" + r, i);
			if (typeof r == "object" && r) {
				switch (r.$$typeof) {
					case ie: return e = e.get(r.key === null ? n : r.key) || null, l(t, e, r, i);
					case C: return e = e.get(r.key === null ? n : r.key) || null, u(t, e, r, i);
					case me: return r = hd(r), m(e, t, n, r, i);
				}
				if (we(r) || xe(r)) return e = e.get(n) || null, d(t, e, r, i, null);
				if (typeof r.then == "function") return m(e, t, n, xd(r), i);
				if (r.$$typeof === le) return m(e, t, n, yu(t, r), i);
				Cd(t, r);
			}
			return null;
		}
		function h(c, l, u, d) {
			if (typeof u == "object" && u && u.type === ae && u.key === null && u.props.ref === void 0 && (u = u.props.children), typeof u == "object" && u) {
				switch (u.$$typeof) {
					case ie:
						e: {
							for (var g = u.key; l !== null;) {
								if (l.key === g) {
									if ((g = u.type) === ae) {
										if (l.tag === 7) {
											n(c, l.sibling), d = a(l, u.props.children), Sd(d, u), d.return = c, c = d;
											break e;
										}
									} else if (l.elementType === g || typeof g == "object" && g && g.$$typeof === me && hd(g) === l.type) {
										n(c, l.sibling), d = a(l, u.props), Sd(d, u), d.return = c, c = d;
										break e;
									}
									n(c, l);
									break;
								}
								t(c, l), l = l.sibling;
							}
							d = u.type === ae ? il(u.props.children, c.mode, d, u.key) : rl(u.type, u.key, u.props, null, c.mode, d), Sd(d, u), d.return = c, c = d;
						}
						return s(c);
					case C:
						e: {
							for (g = u.key; l !== null;) {
								if (l.key === g) {
									if (l.tag === 4 && l.stateNode.containerInfo === u.containerInfo && l.stateNode.implementation === u.implementation) {
										n(c, l.sibling), d = a(l, u.children || []), d.return = c, c = d;
										break e;
									}
									n(c, l);
									break;
								}
								t(c, l), l = l.sibling;
							}
							d = sl(u, c.mode, d), d.return = c, c = d;
						}
						return s(c);
					case me: return u = hd(u), h(c, l, u, d);
				}
				if (we(u)) return function(i, a, s, c) {
					for (var l = null, u = null, d = a, h = a = 0, g = null; d !== null && h < s.length; h++) {
						d.index > h ? (g = d, d = null) : g = d.sibling;
						var _ = p(i, d, s[h], c);
						if (_ === null) {
							d === null && (d = g);
							break;
						}
						e && d && _.alternate === null && t(i, d), a = o(_, a, h), u === null ? l = _ : u.sibling = _, u = _, d = g;
					}
					if (h === s.length) return n(i, d), R && yl(i, h), l;
					if (d === null) {
						for (; h < s.length; h++) (d = f(i, s[h], c)) !== null && (a = o(d, a, h), u === null ? l = d : u.sibling = d, u = d);
						return R && yl(i, h), l;
					}
					for (d = r(d); h < s.length; h++) (g = m(d, i, h, s[h], c)) !== null && (e && (_ = g.alternate) !== null && d.delete(_.key === null ? h : _.key), a = o(g, a, h), u === null ? l = g : u.sibling = g, u = g);
					return e && d.forEach(function(e) {
						return t(i, e);
					}), R && yl(i, h), l;
				}(c, l, u, d);
				if (xe(u)) {
					if (typeof (g = xe(u)) != "function") throw Error(i(150));
					return u = g.call(u), function(a, s, c, l) {
						if (c == null) throw Error(i(151));
						for (var u = null, d = null, h = s, g = s = 0, _ = null, v = c.next(); h !== null && !v.done; g++, v = c.next()) {
							h.index > g ? (_ = h, h = null) : _ = h.sibling;
							var y = p(a, h, v.value, l);
							if (y === null) {
								h === null && (h = _);
								break;
							}
							e && h && y.alternate === null && t(a, h), s = o(y, s, g), d === null ? u = y : d.sibling = y, d = y, h = _;
						}
						if (v.done) return n(a, h), R && yl(a, g), u;
						if (h === null) {
							for (; !v.done; g++, v = c.next()) (v = f(a, v.value, l)) !== null && (s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
							return R && yl(a, g), u;
						}
						for (h = r(h); !v.done; g++, v = c.next()) (v = m(h, a, g, v.value, l)) !== null && (e && (_ = v.alternate) !== null && h.delete(_.key === null ? g : _.key), s = o(v, s, g), d === null ? u = v : d.sibling = v, d = v);
						return e && h.forEach(function(e) {
							return t(a, e);
						}), R && yl(a, g), u;
					}(c, l, u, d);
				}
				if (typeof u.then == "function") return h(c, l, xd(u), d);
				if (u.$$typeof === le) return h(c, l, yu(c, u), d);
				Cd(c, u);
			}
			return typeof u == "string" && u !== "" || typeof u == "number" || typeof u == "bigint" ? (u = "" + u, l !== null && l.tag === 6 ? (n(c, l.sibling), d = a(l, u)) : (n(c, l), d = al(u, c.mode, d)), d.return = c, c = d, s(c)) : n(c, l);
		}
		return function(e, t, n, r) {
			try {
				bd = 0;
				var i = h(e, t, n, r);
				return yd = null, i;
			} catch (t) {
				if (t === ud || t === U) throw t;
				var a = Ec(29, t, null, e.mode);
				return a.lanes = r, a.return = e, a;
			}
		};
	}
	var Td = wd(!0), Ed = wd(!1), ef = !1;
	function tf(e) {
		e.updateQueue = {
			baseState: e.memoizedState,
			firstBaseUpdate: null,
			lastBaseUpdate: null,
			shared: {
				pending: null,
				lanes: 0,
				hiddenCallbacks: null
			},
			callbacks: null
		};
	}
	function nf(e, t) {
		e = e.updateQueue, t.updateQueue === e && (t.updateQueue = {
			baseState: e.baseState,
			firstBaseUpdate: e.firstBaseUpdate,
			lastBaseUpdate: e.lastBaseUpdate,
			shared: e.shared,
			callbacks: null
		});
	}
	function rf(e) {
		return {
			lane: e,
			tag: 0,
			payload: null,
			callback: null,
			next: null
		};
	}
	function af(e, t, n) {
		var r = e.updateQueue;
		if (r === null) return null;
		if (r = r.shared, J & 2) {
			var i = r.pending;
			return i === null ? t.next = t : (t.next = i.next, i.next = t), r.pending = t, t = Cc(e), Sc(e, null, n), t;
		}
		return yc(e, r, t, n), Cc(e);
	}
	function of(e, t, n) {
		if ((t = t.updateQueue) !== null && (t = t.shared, n & 4194048)) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, gn(e, n);
		}
	}
	function sf(e, t) {
		var n = e.updateQueue, r = e.alternate;
		if (r !== null && (r = r.updateQueue, n === r)) {
			var i = null, a = null;
			if ((n = n.firstBaseUpdate) !== null) {
				do {
					var o = {
						lane: n.lane,
						tag: n.tag,
						payload: n.payload,
						callback: null,
						next: null
					};
					a === null ? i = a = o : a = a.next = o, n = n.next;
				} while (n !== null);
				a === null ? i = a = t : a = a.next = t;
			} else i = a = t;
			n = {
				baseState: r.baseState,
				firstBaseUpdate: i,
				lastBaseUpdate: a,
				shared: r.shared,
				callbacks: r.callbacks
			}, e.updateQueue = n;
		} else (e = n.lastBaseUpdate) === null ? n.firstBaseUpdate = t : e.next = t, n.lastBaseUpdate = t;
	}
	var cf = !1;
	function lf() {
		if (cf) {
			var e = rd;
			if (e !== null) throw e;
		}
	}
	function uf(e, t, n, r) {
		cf = !1;
		var i = e.updateQueue;
		ef = !1;
		var a = i.firstBaseUpdate, o = i.lastBaseUpdate, s = i.shared.pending;
		if (s !== null) {
			i.shared.pending = null;
			var c = s, l = c.next;
			c.next = null, o === null ? a = l : o.next = l, o = c;
			var u = e.alternate;
			u !== null && (u = u.updateQueue, (s = u.lastBaseUpdate) !== o && (s === null ? u.firstBaseUpdate = l : s.next = l, u.lastBaseUpdate = c));
		}
		if (a !== null) {
			var d = i.baseState;
			o = 0, u = l = c = null, s = a;
			do {
				var f = s.lane & -536870913, p = f !== s.lane;
				if (p ? (X & f) === f : (r & f) === f) {
					f !== 0 && f === nd && (cf = !0), u !== null && (u = u.next = {
						lane: 0,
						tag: s.tag,
						payload: s.payload,
						callback: null,
						next: null
					});
					e: {
						var m = e, h = s;
						f = t;
						var g = n;
						switch (h.tag) {
							case 1:
								if (typeof (m = h.payload) == "function") {
									d = m.call(g, d, f);
									break e;
								}
								d = m;
								break e;
							case 3: m.flags = m.flags & -65537 | 128;
							case 0:
								if (m = h.payload, (f = typeof m == "function" ? m.call(g, d, f) : m) == null) break e;
								d = S({}, d, f);
								break e;
							case 2: ef = !0;
						}
					}
					(f = s.callback) !== null && (e.flags |= 64, p && (e.flags |= 8192), (p = i.callbacks) === null ? i.callbacks = [f] : p.push(f));
				} else p = {
					lane: f,
					tag: s.tag,
					payload: s.payload,
					callback: s.callback,
					next: null
				}, u === null ? (l = u = p, c = d) : u = u.next = p, o |= f;
				if ((s = s.next) === null) {
					if ((s = i.shared.pending) === null) break;
					p = s, s = p.next, p.next = null, i.lastBaseUpdate = p, i.shared.pending = null;
				}
			} while (1);
			u === null && (c = d), i.baseState = c, i.firstBaseUpdate = l, i.lastBaseUpdate = u, a === null && (i.shared.lanes = 0), vy |= o, e.lanes = o, e.memoizedState = d;
		}
	}
	function df(e, t) {
		if (typeof e != "function") throw Error(i(191, e));
		e.call(t);
	}
	function ff(e, t) {
		var n = e.callbacks;
		if (n !== null) for (e.callbacks = null, e = 0; e < n.length; e++) df(n[e], t);
	}
	var pf = tt(null), mf = tt(0);
	function hf(e, t) {
		e = gy, D(mf, e), D(pf, t), gy = e | t.baseLanes;
	}
	function gf() {
		D(mf, gy), D(pf, pf.current);
	}
	function _f() {
		gy = mf.current, E(pf), E(mf);
	}
	var vf = tt(null), yf = null;
	function bf(e) {
		var t = e.alternate;
		D(Tf, Tf.current & 1), D(vf, e), yf === null && (t === null || pf.current !== null || t.memoizedState !== null) && (yf = e);
	}
	function xf(e) {
		D(Tf, Tf.current), D(vf, e), yf === null && (yf = e);
	}
	function Sf(e) {
		e.tag === 22 ? (D(Tf, Tf.current), D(vf, e), yf === null && (yf = e)) : Cf();
	}
	function Cf() {
		D(Tf, Tf.current), D(vf, vf.current);
	}
	function wf(e) {
		E(vf), yf === e && (yf = null), E(Tf);
	}
	var Tf = tt(0);
	function Ef(e, t) {
		D(vf, vf.current), D(Tf, t);
	}
	function ep(e) {
		E(Tf), E(vf), yf === e && (yf = null);
	}
	function tp(e) {
		for (var t = e; t !== null;) {
			if (t.tag === 13) {
				var n = t.memoizedState;
				if (n !== null && ((n = n.dehydrated) === null || c8(n) || l8(n))) return t;
			} else if (t.tag === 19 && t.memoizedProps.revealOrder !== "independent") {
				if (t.flags & 128) return t;
			} else if (t.child !== null) {
				t.child.return = t, t = t.child;
				continue;
			}
			if (t === e) break;
			for (; t.sibling === null;) {
				if (t.return === null || t.return === e) return null;
				t = t.return;
			}
			t.sibling.return = t.return, t = t.sibling;
		}
		return null;
	}
	var W = 0, G = null, K = null, np = null, rp = !1, ip = !1, ap = !1, op = 0, sp = 0, cp = null, lp = 0;
	function up() {
		throw Error(i(321));
	}
	function dp(e, t) {
		if (t === null) return !1;
		for (var n = 0; n < t.length && n < e.length; n++) if (!ls(e[n], t[n])) return !1;
		return !0;
	}
	function fp(e, t, n, r, i, a) {
		return W = a, G = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, w.H = e === null || e.memoizedState === null ? tg : ng, ap = !1, a = n(r, i), ap = !1, ip && (a = mp(t, n, r, i)), pp(e), a;
	}
	function pp(e) {
		w.H = eg;
		var t = K !== null && K.next !== null;
		if (W = 0, np = K = G = null, rp = !1, sp = 0, cp = null, t) throw Error(i(300));
		e === null || yg || (e = e.dependencies) !== null && z(e) && (yg = !0);
	}
	function mp(e, t, n, r) {
		G = e;
		var a = 0;
		do {
			if (ip && (cp = null), sp = 0, ip = !1, 25 <= a) throw Error(i(301));
			if (a += 1, np = K = null, e.updateQueue != null) {
				var o = e.updateQueue;
				o.lastEffect = null, o.events = null, o.stores = null, o.memoCache != null && (o.memoCache.index = 0);
			}
			w.H = rg, o = t(n, r);
		} while (ip);
		return o;
	}
	function hp() {
		var e = w.H, t = e.useState()[0];
		return t = typeof t.then == "function" ? Sp(t) : t, e = e.useState()[0], (K === null ? null : K.memoizedState) !== e && (G.flags |= 1024), t;
	}
	function gp() {
		var e = op !== 0;
		return op = 0, e;
	}
	function _p(e, t, n) {
		t.updateQueue = e.updateQueue, t.flags &= -2053, e.lanes &= ~n;
	}
	function vp(e) {
		if (rp) {
			for (e = e.memoizedState; e !== null;) {
				var t = e.queue;
				t !== null && (t.pending = null), e = e.next;
			}
			rp = !1;
		}
		W = 0, np = K = G = null, ip = !1, sp = op = 0, cp = null;
	}
	function yp() {
		var e = {
			memoizedState: null,
			baseState: null,
			baseQueue: null,
			queue: null,
			next: null
		};
		return np === null ? G.memoizedState = np = e : np = np.next = e, np;
	}
	function bp() {
		if (K === null) {
			var e = G.alternate;
			e = e === null ? null : e.memoizedState;
		} else e = K.next;
		var t = np === null ? G.memoizedState : np.next;
		if (t !== null) np = t, K = e;
		else {
			if (e === null) throw G.alternate === null ? Error(i(467)) : Error(i(310));
			K = e, e = {
				memoizedState: K.memoizedState,
				baseState: K.baseState,
				baseQueue: K.baseQueue,
				queue: K.queue,
				next: null
			}, np === null ? G.memoizedState = np = e : np = np.next = e;
		}
		return np;
	}
	function xp() {
		return {
			lastEffect: null,
			events: null,
			stores: null,
			memoCache: null
		};
	}
	function Sp(e) {
		var t = sp;
		return sp += 1, cp === null && (cp = []), e = md(cp, e, t), t = G, (np === null ? t.memoizedState : np.next) === null && (t = t.alternate, w.H = t === null || t.memoizedState === null ? tg : ng), e;
	}
	function Cp(e) {
		if (typeof e == "object" && e) {
			if (typeof e.then == "function") return Sp(e);
			if (e.$$typeof === ye) return;
			if (e.$$typeof === le) return vu(e);
		}
		throw Error(i(438, String(e)));
	}
	function wp(e) {
		var t = null, n = G.updateQueue;
		if (n !== null && (t = n.memoCache), t == null) {
			var r = G.alternate;
			r !== null && (r = r.updateQueue) !== null && (r = r.memoCache) != null && (t = {
				data: r.data.map(function(e) {
					return e.slice();
				}),
				index: 0
			});
		}
		if (t ??= {
			data: [],
			index: 0
		}, n === null && (n = xp(), G.updateQueue = n), n.memoCache = t, (n = t.data[t.index]) === void 0) for (n = t.data[t.index] = Array(e), r = 0; r < e; r++) n[r] = _e;
		return t.index++, n;
	}
	function Tp(e, t) {
		return typeof t == "function" ? t(e) : t;
	}
	function Ep(e) {
		return em(bp(), K, e);
	}
	function em(e, t, n) {
		var r = e.queue;
		if (r === null) throw Error(i(311));
		r.lastRenderedReducer = n;
		var a = e.baseQueue, o = r.pending;
		if (o !== null) {
			if (a !== null) {
				var s = a.next;
				a.next = o.next, o.next = s;
			}
			t.baseQueue = a = o, r.pending = null;
		}
		if (o = e.baseState, a === null) e.memoizedState = o;
		else {
			t = a.next;
			var c = s = null, l = null, u = t, d = !1;
			do {
				var f = u.lane & -536870913;
				if (f === u.lane ? (W & f) === f : (X & f) === f) {
					var p = u.revertLane;
					if (p === 0) l !== null && (l = l.next = {
						lane: 0,
						revertLane: 0,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}), f === nd && (d = !0);
					else if ((W & p) === p) {
						u = u.next, p === nd && (d = !0);
						continue;
					} else f = {
						lane: 0,
						revertLane: u.revertLane,
						gesture: null,
						action: u.action,
						hasEagerState: u.hasEagerState,
						eagerState: u.eagerState,
						next: null
					}, l === null ? (c = l = f, s = o) : l = l.next = f, G.lanes |= p, vy |= p;
					f = u.action, ap && n(o, f), o = u.hasEagerState ? u.eagerState : n(o, f);
				} else p = {
					lane: f,
					revertLane: u.revertLane,
					gesture: u.gesture,
					action: u.action,
					hasEagerState: u.hasEagerState,
					eagerState: u.eagerState,
					next: null
				}, l === null ? (c = l = p, s = o) : l = l.next = p, G.lanes |= f, vy |= f;
				u = u.next;
			} while (u !== null && u !== t);
			if (l === null ? s = o : l.next = c, !ls(o, e.memoizedState) && (yg = !0, d && (n = rd) !== null)) throw n;
			e.memoizedState = o, e.baseState = s, e.baseQueue = l, r.lastRenderedState = o;
		}
		return a === null && (r.lanes = 0), [e.memoizedState, r.dispatch];
	}
	function tm(e) {
		var t = bp(), n = t.queue;
		if (n === null) throw Error(i(311));
		n.lastRenderedReducer = e;
		var r = n.dispatch, a = n.pending, o = t.memoizedState;
		if (a !== null) {
			n.pending = null;
			var s = a = a.next;
			do
				o = e(o, s.action), s = s.next;
			while (s !== a);
			ls(o, t.memoizedState) || (yg = !0), t.memoizedState = o, t.baseQueue === null && (t.baseState = o), n.lastRenderedState = o;
		}
		return [o, r];
	}
	function nm(e, t, n) {
		var r = G, a = bp(), o = R;
		if (o) {
			if (n === void 0) throw Error(i(407));
			n = n();
		} else n = t();
		var s = !ls((K || a).memoizedState, n);
		if (s && (a.memoizedState = n, yg = !0), a = a.queue, eh(am.bind(null, r, a, e), [e]), e = a.getSnapshot !== t || s || np !== null && !!(np.memoizedState.tag & 1), Sm(e ? 9 : 8, { destroy: void 0 }, im.bind(null, r, a, n, t), null), e) {
			if (r.flags |= 2048, dy === null) throw Error(i(349));
			o || W & 127 || rm(r, t, n);
		}
		return n;
	}
	function rm(e, t, n) {
		e.flags |= 16384, e = {
			getSnapshot: t,
			value: n
		}, (t = G.updateQueue) === null ? (t = xp(), G.updateQueue = t, t.stores = [e]) : (n = t.stores) === null ? t.stores = [e] : n.push(e);
	}
	function im(e, t, n, r) {
		t.value = n, t.getSnapshot = r, om(t) && sm(e);
	}
	function am(e, t, n) {
		return n(function() {
			om(t) && sm(e);
		});
	}
	function om(e) {
		var t = e.getSnapshot;
		e = e.value;
		try {
			var n = t();
			return !ls(e, n);
		} catch {
			return !0;
		}
	}
	function sm(e) {
		var t = xc(e, 2);
		t !== null && y2(t, e, 2);
	}
	function cm(e) {
		var t = yp();
		if (typeof e == "function") {
			var n = e;
			if (e = n(), ap) {
				Et(!0);
				try {
					n();
				} finally {
					Et(!1);
				}
			}
		}
		return t.memoizedState = t.baseState = e, t.queue = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: Tp,
			lastRenderedState: e
		}, t;
	}
	function lm(e, t, n, r) {
		return e.baseState = n, em(e, K, typeof r == "function" ? r : Tp);
	}
	function um(e, t, n, r, a) {
		if (wh(e)) throw Error(i(485));
		if ((e = t.action) !== null) {
			var o = {
				payload: a,
				action: e,
				next: null,
				isTransition: !0,
				status: "pending",
				value: null,
				reason: null,
				listeners: [],
				then: function(e) {
					o.listeners.push(e);
				}
			};
			w.T === null ? o.isTransition = !1 : n(!0), r(o), (n = t.pending) === null ? (o.next = t.pending = o, dm(t, o)) : (o.next = n.next, t.pending = n.next = o);
		}
	}
	function dm(e, t) {
		var n = t.action, r = t.payload, i = e.state;
		if (t.isTransition) {
			var a = w.T, o = {};
			o.types = a === null ? null : a.types, w.T = o;
			try {
				var s = n(i, r), c = w.S;
				c !== null && c(o, s), fm(e, t, s);
			} catch (n) {
				mm(e, t, n);
			} finally {
				a !== null && o.types !== null && (a.types = o.types), w.T = a;
			}
		} else try {
			a = n(i, r), fm(e, t, a);
		} catch (n) {
			mm(e, t, n);
		}
	}
	function fm(e, t, n) {
		typeof n == "object" && n && typeof n.then == "function" ? n.then(function(n) {
			pm(e, t, n);
		}, function(n) {
			return mm(e, t, n);
		}) : pm(e, t, n);
	}
	function pm(e, t, n) {
		t.status = "fulfilled", t.value = n, hm(t), e.state = n, (t = e.pending) !== null && ((n = t.next) === t ? e.pending = null : (n = n.next, t.next = n, dm(e, n)));
	}
	function mm(e, t, n) {
		var r = e.pending;
		if (e.pending = null, r !== null) {
			r = r.next;
			do
				t.status = "rejected", t.reason = n, hm(t), t = t.next;
			while (t !== r);
		}
		e.action = null;
	}
	function hm(e) {
		e = e.listeners;
		for (var t = 0; t < e.length; t++) (0, e[t])();
	}
	function gm(e, t) {
		return t;
	}
	function _m(e, t) {
		if (R) {
			var n = dy.formState;
			if (n !== null) {
				e: {
					var r = G;
					if (R) {
						if (Tl) {
							t: {
								for (var i = Tl, a = eu; i.nodeType !== 8;) if (!a || (i = d8(i.nextSibling)) === null) {
									i = null;
									break t;
								}
								a = i.data, i = a === "F!" || a === "F" ? i : null;
							}
							if (i) {
								Tl = d8(i.nextSibling), r = i.data === "F!";
								break e;
							}
						}
						nu(r);
					}
					r = !1;
				}
				r && (t = n[0]);
			}
		}
		return n = yp(), n.memoizedState = n.baseState = t, r = {
			pending: null,
			lanes: 0,
			dispatch: null,
			lastRenderedReducer: gm,
			lastRenderedState: t
		}, n.queue = r, n = xh.bind(null, G, r), r.dispatch = n, r = cm(!1), a = Ch.bind(null, G, !1, r.queue), r = yp(), i = {
			state: t,
			dispatch: null,
			action: e,
			pending: null
		}, r.queue = i, n = um.bind(null, G, i, a, n), i.dispatch = n, r.memoizedState = e, [
			t,
			n,
			!1
		];
	}
	function vm(e) {
		return ym(bp(), K, e);
	}
	function ym(e, t, n) {
		if (t = em(e, t, gm)[0], e = Ep(Tp)[0], typeof t == "object" && t && typeof t.then == "function") try {
			var r = Sp(t);
		} catch (e) {
			throw e === ud ? U : e;
		}
		else r = t;
		t = bp();
		var i = t.queue, a = i.dispatch;
		return n !== t.memoizedState && (G.flags |= 2048, Sm(9, { destroy: void 0 }, bm.bind(null, i, n), null)), [
			r,
			a,
			e
		];
	}
	function bm(e, t) {
		e.action = t;
	}
	function xm(e) {
		var t = bp(), n = K;
		if (n !== null) return ym(t, n, e);
		bp(), t = t.memoizedState, n = bp();
		var r = n.queue.dispatch;
		return n.memoizedState = e, [
			t,
			r,
			!1
		];
	}
	function Sm(e, t, n, r) {
		return e = {
			tag: e,
			create: n,
			deps: r,
			inst: t,
			next: null
		}, (t = G.updateQueue) === null && (t = xp(), G.updateQueue = t), (n = t.lastEffect) === null ? t.lastEffect = e.next = e : (r = n.next, n.next = e, e.next = r, t.lastEffect = e), e;
	}
	function Cm() {
		return bp().memoizedState;
	}
	function wm(e, t, n, r) {
		var i = yp();
		G.flags |= e, i.memoizedState = Sm(1 | t, { destroy: void 0 }, n, r === void 0 ? null : r);
	}
	function Tm(e, t, n, r) {
		var i = bp();
		r = r === void 0 ? null : r;
		var a = i.memoizedState.inst;
		K !== null && r !== null && dp(r, K.memoizedState.deps) ? i.memoizedState = Sm(t, a, n, r) : (G.flags |= e, i.memoizedState = Sm(1 | t, a, n, r));
	}
	function Em(e, t) {
		wm(8390656, 8, e, t);
	}
	function eh(e, t) {
		Tm(2048, 8, e, t);
	}
	function th(e) {
		var t = bp().memoizedState;
		return function(e) {
			G.flags |= 4;
			var t = G.updateQueue;
			if (t === null) t = xp(), G.updateQueue = t, t.events = [e];
			else {
				var n = t.events;
				n === null ? t.events = [e] : n.push(e);
			}
		}({
			ref: t,
			nextImpl: e
		}), function() {
			if (J & 2) throw Error(i(440));
			return t.impl.apply(void 0, arguments);
		};
	}
	function nh(e, t) {
		return Tm(4, 2, e, t);
	}
	function rh(e, t) {
		return Tm(4, 4, e, t);
	}
	function ih(e, t) {
		if (typeof t == "function") {
			e = e();
			var n = t(e);
			return function() {
				typeof n == "function" ? n() : t(null);
			};
		}
		if (t != null) return e = e(), t.current = e, function() {
			t.current = null;
		};
	}
	function ah(e, t, n) {
		n = n == null ? null : n.concat([e]), Tm(4, 4, ih.bind(null, t, e), n);
	}
	function oh() {}
	function sh(e, t) {
		var n = bp();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		return t !== null && dp(t, r[1]) ? r[0] : (n.memoizedState = [e, t], e);
	}
	function ch(e, t) {
		var n = bp();
		t = t === void 0 ? null : t;
		var r = n.memoizedState;
		if (t !== null && dp(t, r[1])) return r[0];
		if (r = e(), ap) {
			Et(!0);
			try {
				e();
			} finally {
				Et(!1);
			}
		}
		return n.memoizedState = [r, t], r;
	}
	function lh(e, t, n) {
		return n === void 0 || W & 0x40000000 && !(X & 261930) ? e.memoizedState = t : (e.memoizedState = n, e = _2(), G.lanes |= e, vy |= e, n);
	}
	function uh(e, t, n, r) {
		return ls(n, t) ? n : pf.current === null ? !(W & 106) || W & 0x40000000 && !(X & 261930) ? (yg = !0, e.memoizedState = n) : (e = _2(), G.lanes |= e, vy |= e, t) : (e = lh(e, n, r), ls(e, t) || (yg = !0), e);
	}
	function dh(e, t, n, r, i) {
		var a = T.p;
		T.p = a !== 0 && 8 > a ? a : 8;
		var o = w.T, s = {};
		s.types = o === null ? null : o.types, w.T = s, Ch(e, !1, t, n);
		try {
			var c = i(), l = w.S;
			l !== null && l(s, c), typeof c == "object" && c && typeof c.then == "function" ? Sh(e, t, ad(c, r), g2(e)) : Sh(e, t, r, g2(e));
		} catch (n) {
			Sh(e, t, {
				then: function() {},
				status: "rejected",
				reason: n
			}, g2());
		} finally {
			T.p = a, o !== null && s.types !== null && (o.types = s.types), w.T = o;
		}
	}
	function fh() {}
	function ph(e, t, n, r) {
		if (e.tag !== 5) throw Error(i(476));
		dh(e, mh(e).queue, t, Te, n === null ? fh : function() {
			return hh(e), n(r);
		});
	}
	function mh(e) {
		var t = e.memoizedState;
		if (t !== null) return t;
		t = {
			memoizedState: Te,
			baseState: Te,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: Tp,
				lastRenderedState: Te
			},
			next: null
		};
		var n = {};
		return t.next = {
			memoizedState: n,
			baseState: n,
			baseQueue: null,
			queue: {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: Tp,
				lastRenderedState: n
			},
			next: null
		}, e.memoizedState = t, (e = e.alternate) !== null && (e.memoizedState = t), t;
	}
	function hh(e) {
		var t = mh(e);
		t.next === null && (t = e.alternate.memoizedState), Sh(e, t.next.queue, {}, g2());
	}
	function gh() {
		return vu(Cx);
	}
	function _h() {
		return bp().memoizedState;
	}
	function vh() {
		return bp().memoizedState;
	}
	function yh(e) {
		for (var t = e.return; t !== null;) {
			switch (t.tag) {
				case 24:
				case 3:
					var n = g2();
					e = rf(n);
					var r = af(t, e, n);
					r !== null && (y2(r, t, n), of(r, t, n)), t = { cache: wu() }, e.payload = t;
					return;
			}
			t = t.return;
		}
	}
	function bh(e, t, n) {
		var r = g2();
		n = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, wh(e) ? Th(t, n) : (n = bc(e, t, n, r)) !== null && (y2(n, e, r), Eh(n, t, r));
	}
	function xh(e, t, n) {
		Sh(e, t, n, g2());
	}
	function Sh(e, t, n, r) {
		var i = {
			lane: r,
			revertLane: 0,
			gesture: null,
			action: n,
			hasEagerState: !1,
			eagerState: null,
			next: null
		};
		if (wh(e)) Th(t, i);
		else {
			var a = e.alternate;
			if (e.lanes === 0 && (a === null || a.lanes === 0) && (a = t.lastRenderedReducer) !== null) try {
				var o = t.lastRenderedState, s = a(o, n);
				if (i.hasEagerState = !0, i.eagerState = s, ls(s, o)) return yc(e, t, i, 0), dy === null && vc(), !1;
			} catch {}
			if ((n = bc(e, t, i, r)) !== null) return y2(n, e, r), Eh(n, t, r), !0;
		}
		return !1;
	}
	function Ch(e, t, n, r) {
		if (r = {
			lane: 2,
			revertLane: h3(),
			gesture: null,
			action: r,
			hasEagerState: !1,
			eagerState: null,
			next: null
		}, wh(e)) {
			if (t) throw Error(i(479));
		} else (t = bc(e, n, r, 2)) !== null && y2(t, e, 2);
	}
	function wh(e) {
		var t = e.alternate;
		return e === G || t !== null && t === G;
	}
	function Th(e, t) {
		ip = rp = !0;
		var n = e.pending;
		n === null ? t.next = t : (t.next = n.next, n.next = t), e.pending = t;
	}
	function Eh(e, t, n) {
		if (n & 4194048) {
			var r = t.lanes;
			r &= e.pendingLanes, n |= r, t.lanes = n, gn(e, n);
		}
	}
	var eg = {
		readContext: vu,
		use: Cp,
		useCallback: up,
		useContext: up,
		useEffect: up,
		useImperativeHandle: up,
		useLayoutEffect: up,
		useInsertionEffect: up,
		useMemo: up,
		useReducer: up,
		useRef: up,
		useState: up,
		useDebugValue: up,
		useDeferredValue: up,
		useTransition: up,
		useSyncExternalStore: up,
		useId: up,
		useHostTransitionStatus: up,
		useFormState: up,
		useActionState: up,
		useOptimistic: up,
		useMemoCache: up,
		useCacheRefresh: up,
		useEffectEvent: up
	}, tg = {
		readContext: vu,
		use: Cp,
		useCallback: function(e, t) {
			return yp().memoizedState = [e, t === void 0 ? null : t], e;
		},
		useContext: vu,
		useEffect: Em,
		useImperativeHandle: function(e, t, n) {
			n = n == null ? null : n.concat([e]), wm(4194308, 4, ih.bind(null, t, e), n);
		},
		useLayoutEffect: function(e, t) {
			return wm(4194308, 4, e, t);
		},
		useInsertionEffect: function(e, t) {
			wm(4, 2, e, t);
		},
		useMemo: function(e, t) {
			var n = yp();
			t = t === void 0 ? null : t;
			var r = e();
			if (ap) {
				Et(!0);
				try {
					e();
				} finally {
					Et(!1);
				}
			}
			return n.memoizedState = [r, t], r;
		},
		useReducer: function(e, t, n) {
			var r = yp();
			if (n !== void 0) {
				var i = n(t);
				if (ap) {
					Et(!0);
					try {
						n(t);
					} finally {
						Et(!1);
					}
				}
			} else i = t;
			return r.memoizedState = r.baseState = i, e = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: e,
				lastRenderedState: i
			}, r.queue = e, e = e.dispatch = bh.bind(null, G, e), [r.memoizedState, e];
		},
		useRef: function(e) {
			var t = yp();
			return e = { current: e }, t.memoizedState = e;
		},
		useState: function(e) {
			e = cm(e);
			var t = e.queue, n = xh.bind(null, G, t);
			return t.dispatch = n, [e.memoizedState, n];
		},
		useDebugValue: oh,
		useDeferredValue: function(e, t) {
			return lh(yp(), e, t);
		},
		useTransition: function() {
			var e = cm(!1);
			return e = dh.bind(null, G, e.queue, !0, !1), yp().memoizedState = e, [!1, e];
		},
		useSyncExternalStore: function(e, t, n) {
			var r = G, a = yp();
			if (R) {
				if (n === void 0) throw Error(i(407));
				n = n();
			} else {
				if (n = t(), dy === null) throw Error(i(349));
				X & 127 || rm(r, t, n);
			}
			a.memoizedState = n;
			var o = {
				value: n,
				getSnapshot: t
			};
			return a.queue = o, Em(am.bind(null, r, o, e), [e]), r.flags |= 2048, Sm(9, { destroy: void 0 }, im.bind(null, r, o, n, t), null), n;
		},
		useId: function() {
			var e = yp(), t = dy.identifierPrefix;
			if (R) {
				var n = vl, r = _l;
				n = (r & ~(1 << 32 - en(r) - 1)).toString(32) + n, t = "_" + t + "R_" + n, n = op++, 0 < n && (t += "H" + n.toString(32)), t += "_";
			} else n = lp++, t = "_" + t + "r_" + n.toString(32) + "_";
			return e.memoizedState = t;
		},
		useHostTransitionStatus: gh,
		useFormState: _m,
		useActionState: _m,
		useOptimistic: function(e) {
			var t = yp();
			t.memoizedState = t.baseState = e;
			var n = {
				pending: null,
				lanes: 0,
				dispatch: null,
				lastRenderedReducer: null,
				lastRenderedState: null
			};
			return t.queue = n, t = Ch.bind(null, G, !0, n), n.dispatch = t, [e, t];
		},
		useMemoCache: wp,
		useCacheRefresh: function() {
			return yp().memoizedState = yh.bind(null, G);
		},
		useEffectEvent: function(e) {
			var t = yp(), n = { impl: e };
			return t.memoizedState = n, function() {
				if (J & 2) throw Error(i(440));
				return n.impl.apply(void 0, arguments);
			};
		}
	}, ng = {
		readContext: vu,
		use: Cp,
		useCallback: sh,
		useContext: vu,
		useEffect: eh,
		useImperativeHandle: ah,
		useInsertionEffect: nh,
		useLayoutEffect: rh,
		useMemo: ch,
		useReducer: Ep,
		useRef: Cm,
		useState: function() {
			return Ep(Tp);
		},
		useDebugValue: oh,
		useDeferredValue: function(e, t) {
			return uh(bp(), K.memoizedState, e, t);
		},
		useTransition: function() {
			var e = Ep(Tp)[0], t = bp().memoizedState;
			return [typeof e == "boolean" ? e : Sp(e), t];
		},
		useSyncExternalStore: nm,
		useId: _h,
		useHostTransitionStatus: gh,
		useFormState: vm,
		useActionState: vm,
		useOptimistic: function(e, t) {
			return lm(bp(), K, e, t);
		},
		useMemoCache: wp,
		useCacheRefresh: vh,
		useEffectEvent: th
	}, rg = {
		readContext: vu,
		use: Cp,
		useCallback: sh,
		useContext: vu,
		useEffect: eh,
		useImperativeHandle: ah,
		useInsertionEffect: nh,
		useLayoutEffect: rh,
		useMemo: ch,
		useReducer: tm,
		useRef: Cm,
		useState: function() {
			return tm(Tp);
		},
		useDebugValue: oh,
		useDeferredValue: function(e, t) {
			var n = bp();
			return K === null ? lh(n, e, t) : uh(n, K.memoizedState, e, t);
		},
		useTransition: function() {
			var e = tm(Tp)[0], t = bp().memoizedState;
			return [typeof e == "boolean" ? e : Sp(e), t];
		},
		useSyncExternalStore: nm,
		useId: _h,
		useHostTransitionStatus: gh,
		useFormState: xm,
		useActionState: xm,
		useOptimistic: function(e, t) {
			var n = bp();
			return K === null ? (n.baseState = e, [e, n.queue.dispatch]) : lm(n, K, e, t);
		},
		useMemoCache: wp,
		useCacheRefresh: vh,
		useEffectEvent: th
	};
	function ig(e, t, n, r) {
		t = e.memoizedState, n = n(r, t), n = n == null ? t : S({}, t, n), e.memoizedState = n, e.lanes === 0 && (e.updateQueue.baseState = n);
	}
	var ag = {
		enqueueSetState: function(e, t, n) {
			e = e._reactInternals;
			var r = g2(), i = rf(r);
			i.payload = t, n != null && (i.callback = n), (t = af(e, i, r)) !== null && (y2(t, e, r), of(t, e, r));
		},
		enqueueReplaceState: function(e, t, n) {
			e = e._reactInternals;
			var r = g2(), i = rf(r);
			i.tag = 1, i.payload = t, n != null && (i.callback = n), (t = af(e, i, r)) !== null && (y2(t, e, r), of(t, e, r));
		},
		enqueueForceUpdate: function(e, t) {
			e = e._reactInternals;
			var n = g2(), r = rf(n);
			r.tag = 2, t != null && (r.callback = t), (t = af(e, r, n)) !== null && (y2(t, e, n), of(t, e, n));
		}
	};
	function og(e, t, n, r, i, a, o) {
		return typeof (e = e.stateNode).shouldComponentUpdate == "function" ? e.shouldComponentUpdate(r, a, o) : t.prototype && t.prototype.isPureReactComponent ? !us(n, r) || !us(i, a) : !0;
	}
	function sg(e, t, n, r) {
		e = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(n, r), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(n, r), t.state !== e && ag.enqueueReplaceState(t, t.state, null);
	}
	function cg(e, t) {
		var n = t;
		if ("ref" in t) for (var r in n = {}, t) r !== "ref" && (n[r] = t[r]);
		if (e = e.defaultProps) for (var i in n === t && (n = S({}, n)), e) n[i] === void 0 && (n[i] = e[i]);
		return n;
	}
	function lg(e) {
		mc(e);
	}
	function ug(e) {
		console.error(e);
	}
	function dg(e) {
		mc(e);
	}
	function fg(e, t) {
		try {
			(0, e.onUncaughtError)(t.value, { componentStack: t.stack });
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function pg(e, t, n) {
		try {
			(0, e.onCaughtError)(n.value, {
				componentStack: n.stack,
				errorBoundary: t.tag === 1 ? t.stateNode : null
			});
		} catch (e) {
			setTimeout(function() {
				throw e;
			});
		}
	}
	function mg(e, t, n) {
		return n = rf(n), n.tag = 3, n.payload = { element: null }, n.callback = function() {
			fg(e, t);
		}, n;
	}
	function hg(e) {
		return e = rf(e), e.tag = 3, e;
	}
	function gg(e, t, n, r) {
		var i = n.type.getDerivedStateFromError;
		if (typeof i == "function") {
			var a = r.value;
			e.payload = function() {
				return i(a);
			}, e.callback = function() {
				pg(t, n, r);
			};
		}
		var o = n.stateNode;
		o !== null && typeof o.componentDidCatch == "function" && (e.callback = function() {
			pg(t, n, r), typeof i != "function" && (r2 === null ? r2 = /* @__PURE__ */ new Set([this]) : r2.add(this));
			var e = r.stack;
			this.componentDidCatch(r.value, { componentStack: e === null ? "" : e });
		});
	}
	function _g(e, t, n, r, a) {
		if (n.flags |= 32768, typeof r == "object" && r && typeof r.then == "function") {
			if ((t = n.alternate) !== null && gu(t, n, a, !0), (n = vf.current) !== null) {
				switch (n.tag) {
					case 31:
					case 13:
					case 19: return yf === null ? i4() : n.alternate === null && _y === 0 && (_y = 3), n.flags &= -257, n.flags |= 65536, n.lanes = a, r === fd ? n.flags |= 16384 : ((t = n.updateQueue) === null ? n.updateQueue = /* @__PURE__ */ new Set([r]) : t.add(r), w4(e, r, a)), !1;
					case 22: return n.flags |= 65536, r === fd ? n.flags |= 16384 : ((t = n.updateQueue) === null ? (t = {
						transitions: null,
						markerInstances: null,
						retryQueue: /* @__PURE__ */ new Set([r])
					}, n.updateQueue = t) : (n = t.retryQueue) === null ? t.retryQueue = /* @__PURE__ */ new Set([r]) : n.add(r), w4(e, r, a)), !1;
				}
				throw Error(i(435, n.tag));
			}
			return w4(e, r, a), i4(), !1;
		}
		if (R) return (t = vf.current) === null ? (r !== tu && (t = Error(i(423), { cause: r }), cu(ll(t, n))), e = e.current.alternate, e.flags |= 65536, a &= -a, e.lanes |= a, r = ll(r, n), a = mg(e.stateNode, r, a), sf(e, a), _y !== 4 && (_y = 2)) : (!(t.flags & 65536) && (t.flags |= 256), t.flags |= 65536, t.lanes = a, r !== tu && (e = Error(i(422), { cause: r }), cu(ll(e, n)))), !1;
		var o = Error(i(520), { cause: r });
		if (o = ll(o, n), Cy === null ? Cy = [o] : Cy.push(o), _y !== 4 && (_y = 2), t === null) return !0;
		r = ll(r, n), n = t;
		do {
			switch (n.tag) {
				case 3: return n.flags |= 65536, e = a & -a, n.lanes |= e, e = mg(n.stateNode, r, e), sf(n, e), !1;
				case 1:
					if (t = n.type, o = n.stateNode, !(n.flags & 128) && (typeof t.getDerivedStateFromError == "function" || o !== null && typeof o.componentDidCatch == "function" && (r2 === null || !r2.has(o)))) return n.flags |= 65536, a &= -a, n.lanes |= a, a = hg(a), gg(a, e, n, r), sf(n, a), !1;
					break;
				case 22: if (n.memoizedState !== null) return n.flags |= 65536, !1;
			}
			n = n.return;
		} while (n !== null);
		return !1;
	}
	var vg = Error(i(461)), yg = !1;
	function bg(e, t, n, r) {
		t.child = e === null ? Ed(t, null, n, r) : Td(t, e.child, n, r);
	}
	function xg(e, t, n, r, i) {
		n = n.render;
		var a = t.ref;
		if ("ref" in r) {
			var o = {};
			for (var s in r) s !== "ref" && (o[s] = r[s]);
		} else o = r;
		return _u(t), r = fp(e, t, n, o, a, i), s = gp(), e !== null && !yg ? (_p(e, t, i), x_(e, t, i)) : (R && s && xl(t), t.flags |= 1, bg(e, t, r, i), t.child);
	}
	function Sg(e, t, n, r, i) {
		if (e === null) {
			var a = n.type;
			return typeof a == "function" && !el(a) && a.defaultProps === void 0 && n.compare === null ? (t.tag = 15, t.type = a, Cg(e, t, a, r, i)) : (e = rl(n.type, null, r, t, t.mode, i), e.ref = t.ref, e.return = t, t.child = e);
		}
		if (a = e.child, !S_(e, i)) {
			var o = a.memoizedProps;
			if (n = n.compare, n = n === null ? us : n, n(o, r) && e.ref === t.ref) return x_(e, t, i);
		}
		return t.flags |= 1, e = tl(a, r), e.ref = t.ref, e.return = t, t.child = e;
	}
	function Cg(e, t, n, r, i) {
		if (e !== null) {
			var a = e.memoizedProps;
			if (us(a, r) && e.ref === t.ref) {
				if (yg = !1, t.pendingProps = r = a, S_(e, i)) e.flags & 131072 && (yg = !0);
				else return t.lanes = e.lanes, x_(e, t, i);
			}
		}
		return i_(e, t, n, r, i);
	}
	function wg(e, t, n, r) {
		var i = r.children, a = e === null ? null : e.memoizedState;
		if (e === null && t.stateNode === null && (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), r.mode === "hidden") {
			if (t.flags & 128) {
				if (a = a === null ? n : a.baseLanes | n, e !== null) {
					for (r = t.child = e.child, i = 0; r !== null;) i = i | r.lanes | r.childLanes, r = r.sibling;
					r = i & ~a;
				} else r = 0, t.child = null;
				return Eg(e, t, a, n, r);
			}
			if (n & 536870912) t.memoizedState = {
				baseLanes: 0,
				cachePool: null
			}, e !== null && H(t, a === null ? null : a.cachePool), a === null ? gf() : hf(t, a), Sf(t);
			else return r = t.lanes = 536870912, Eg(e, t, a === null ? n : a.baseLanes | n, n, r);
		} else a === null ? (e !== null && H(t, null), gf(), Cf()) : (H(t, a.cachePool), hf(t, a), Cf(), t.memoizedState = null);
		return bg(e, t, i, n), t.child;
	}
	function Tg(e, t) {
		return e !== null && e.tag === 22 || t.stateNode !== null || (t.stateNode = {
			_visibility: 1,
			_pendingMarkers: null,
			_retryCache: null,
			_transitions: null
		}), t.sibling;
	}
	function Eg(e, t, n, r, i) {
		var a = cd();
		return a = a === null ? null : {
			parent: B._currentValue,
			pool: a
		}, t.memoizedState = {
			baseLanes: n,
			cachePool: a
		}, e !== null && H(t, null), gf(), Sf(t), e !== null && gu(e, t, r, !0), t.childLanes = i, null;
	}
	function e_(e, t) {
		return t = p_({
			mode: t.mode,
			children: t.children
		}, e.mode), t.ref = e.ref, e.child = t, t.return = e, t;
	}
	function t_(e, t, n) {
		return Td(t, e.child, null, n), e = e_(t, t.pendingProps), e.flags |= 2, wf(t), t.memoizedState = null, e;
	}
	function n_(e, t, n) {
		var r = t.pendingProps, a = !!(t.flags & 128);
		if (t.flags &= -129, e === null) {
			if (R) {
				if (r.mode === "hidden") return e = e_(t, r), t.lanes = 536870912, e.memoizedState = {
					baseLanes: 0,
					cachePool: null
				}, Tg(null, e);
				if (xf(t), (e = Tl) ? (e = s8(e, eu), (e = e !== null && e.data === "&" ? e : null) !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: gl === null ? null : {
						id: _l,
						overflow: vl
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = ol(e), n.return = t, t.child = n, wl = t, Tl = null)) : e = null, e === null) throw nu(t);
				return t.lanes = 536870912, null;
			}
			return e_(t, r);
		}
		var o = e.memoizedState;
		if (o !== null) {
			var s = o.dehydrated;
			if (xf(t), a) {
				if (t.flags & 256) t.flags &= -257, t = t_(e, t, n);
				else if (t.memoizedState !== null) t.child = e.child, t.flags |= 128, t = null;
				else throw Error(i(558));
			} else if (yg || gu(e, t, n, !1), a = (n & e.childLanes) !== 0, yg || a) {
				if (pf.current === null) {
					if ((r = dy) !== null && (s = _n(r, n)) !== 0 && s !== o.retryLane) throw o.retryLane = s, xc(e, s), y2(r, e, s), vg;
					i4();
				}
				t = t_(e, t, n);
			} else e = o.treeContext, Tl = d8(s.nextSibling), wl = t, R = !0, El = null, eu = !1, e !== null && Cl(t, e), t = e_(t, r), t.flags |= 0x8001000;
			return t;
		}
		return e = tl(e.child, {
			mode: r.mode,
			children: r.children
		}), e.ref = t.ref, t.child = e, e.return = t, e;
	}
	function r_(e, t) {
		var n = t.ref;
		if (n === null) e !== null && e.ref !== null && (t.flags |= 4194816);
		else {
			if (typeof n != "function" && typeof n != "object") throw Error(i(284));
			(e === null || e.ref !== n) && (t.flags |= 4194816);
		}
	}
	function i_(e, t, n, r, i) {
		return _u(t), n = fp(e, t, n, r, void 0, i), r = gp(), e !== null && !yg ? (_p(e, t, i), x_(e, t, i)) : (R && r && xl(t), t.flags |= 1, bg(e, t, n, i), t.child);
	}
	function a_(e, t, n, r, i, a) {
		return _u(t), t.updateQueue = null, n = mp(t, r, n, i), pp(e), r = gp(), e !== null && !yg ? (_p(e, t, a), x_(e, t, a)) : (R && r && xl(t), t.flags |= 1, bg(e, t, n, a), t.child);
	}
	function o_(e, t, n, r, i) {
		if (_u(t), t.stateNode === null) {
			var a = wc, o = n.contextType;
			typeof o == "object" && o && (a = vu(o)), a = new n(r, a), t.memoizedState = a.state !== null && a.state !== void 0 ? a.state : null, a.updater = ag, t.stateNode = a, a._reactInternals = t, a = t.stateNode, a.props = r, a.state = t.memoizedState, a.refs = {}, tf(t), o = n.contextType, a.context = typeof o == "object" && o ? vu(o) : wc, a.state = t.memoizedState, typeof (o = n.getDerivedStateFromProps) == "function" && (ig(t, n, o, r), a.state = t.memoizedState), typeof n.getDerivedStateFromProps == "function" || typeof a.getSnapshotBeforeUpdate == "function" || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (o = a.state, typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount(), o !== a.state && ag.enqueueReplaceState(a, a.state, null), uf(t, r, a, i), lf(), a.state = t.memoizedState), typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !0;
		} else if (e === null) {
			a = t.stateNode;
			var s = t.memoizedProps, c = cg(n, s);
			a.props = c;
			var l = a.context, u = n.contextType;
			o = wc, typeof u == "object" && u && (o = vu(u));
			var d = n.getDerivedStateFromProps;
			u = typeof d == "function" || typeof a.getSnapshotBeforeUpdate == "function", s = t.pendingProps !== s, u || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (s || l !== o) && sg(t, a, r, o), ef = !1;
			var f = t.memoizedState;
			a.state = f, uf(t, r, a, i), lf(), l = t.memoizedState, s || f !== l || ef ? (typeof d == "function" && (ig(t, n, d, r), l = t.memoizedState), (c = ef || og(t, n, c, r, f, l, o)) ? (u || typeof a.UNSAFE_componentWillMount != "function" && typeof a.componentWillMount != "function" || (typeof a.componentWillMount == "function" && a.componentWillMount(), typeof a.UNSAFE_componentWillMount == "function" && a.UNSAFE_componentWillMount()), typeof a.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = r, t.memoizedState = l), a.props = r, a.state = l, a.context = o, r = c) : (typeof a.componentDidMount == "function" && (t.flags |= 4194308), r = !1);
		} else {
			a = t.stateNode, nf(e, t), o = t.memoizedProps, u = cg(n, o), a.props = u, d = t.pendingProps, f = a.context, l = n.contextType, c = wc, typeof l == "object" && l && (c = vu(l)), s = n.getDerivedStateFromProps, (l = typeof s == "function" || typeof a.getSnapshotBeforeUpdate == "function") || typeof a.UNSAFE_componentWillReceiveProps != "function" && typeof a.componentWillReceiveProps != "function" || (o !== d || f !== c) && sg(t, a, r, c), ef = !1, f = t.memoizedState, a.state = f, uf(t, r, a, i), lf();
			var p = t.memoizedState;
			o !== d || f !== p || ef || e !== null && e.dependencies !== null && z(e.dependencies) ? (typeof s == "function" && (ig(t, n, s, r), p = t.memoizedState), (u = ef || og(t, n, u, r, f, p, c) || e !== null && e.dependencies !== null && z(e.dependencies)) ? (l || typeof a.UNSAFE_componentWillUpdate != "function" && typeof a.componentWillUpdate != "function" || (typeof a.componentWillUpdate == "function" && a.componentWillUpdate(r, p, c), typeof a.UNSAFE_componentWillUpdate == "function" && a.UNSAFE_componentWillUpdate(r, p, c)), typeof a.componentDidUpdate == "function" && (t.flags |= 4), typeof a.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), t.memoizedProps = r, t.memoizedState = p), a.props = r, a.state = p, a.context = c, r = u) : (typeof a.componentDidUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 4), typeof a.getSnapshotBeforeUpdate != "function" || o === e.memoizedProps && f === e.memoizedState || (t.flags |= 1024), r = !1);
		}
		return a = r, r_(e, t), r = !!(t.flags & 128), a || r ? (a = t.stateNode, n = r && typeof n.getDerivedStateFromError != "function" ? null : a.render(), t.flags |= 1, e !== null && r ? (t.child = Td(t, e.child, null, i), t.child = Td(t, null, n, i)) : bg(e, t, n, i), t.memoizedState = a.state, e = t.child) : e = x_(e, t, i), e;
	}
	function s_(e, t, n, r) {
		return ou(), t.flags |= 256, bg(e, t, n, r), t.child;
	}
	var c_ = {
		dehydrated: null,
		treeContext: null,
		retryLane: 0,
		hydrationErrors: null
	};
	function l_(e) {
		return {
			baseLanes: e,
			cachePool: ld()
		};
	}
	function u_(e, t, n) {
		return e = e === null ? 0 : e.childLanes & ~n, t && (e |= xy), e;
	}
	function d_(e, t, n) {
		var r = t.pendingProps, a = !1, o = !!(t.flags & 128), s;
		if ((s = o) || (s = e !== null && e.memoizedState === null ? !1 : !!(Tf.current & 2)), s && (a = !0, t.flags &= -129), s = !!(t.flags & 32), t.flags &= -33, e === null) {
			if (R) {
				if (a ? bf(t) : Cf(), (e = Tl) ? (e = s8(e, eu), (e = e !== null && e.data !== "&" ? e : null) !== null && (t.memoizedState = {
					dehydrated: e,
					treeContext: gl === null ? null : {
						id: _l,
						overflow: vl
					},
					retryLane: 536870912,
					hydrationErrors: null
				}, n = ol(e), n.return = t, t.child = n, wl = t, Tl = null)) : e = null, e === null) throw nu(t);
				return t.lanes = l8(e) ? 32 : 536870912, null;
			}
			return o = r.children, r = r.fallback, a ? (Cf(), a = t.mode, o = p_({
				mode: "hidden",
				children: o
			}, a), r = il(r, a, n, null), o.return = t, r.return = t, o.sibling = r, t.child = o, r = t.child, r.memoizedState = l_(n), r.childLanes = u_(e, s, n), t.memoizedState = c_, Tg(null, r)) : (bf(t), f_(t, o));
		}
		var c = e.memoizedState;
		if (c !== null) {
			var l = c.dehydrated;
			if (l !== null) return function(e, t, n, r, a, o, s, c) {
				if (n) return t.flags & 256 ? (bf(t), t.flags &= -257, m_(e, t, c)) : t.memoizedState === null ? (Cf(), o = a.fallback, s = t.mode, a = p_({
					mode: "visible",
					children: a.children
				}, s), o = il(o, s, c, null), o.flags |= 2, a.return = t, o.return = t, a.sibling = o, t.child = a, Td(t, e.child, null, c), a = t.child, a.memoizedState = l_(c), a.childLanes = u_(e, r, c), t.memoizedState = c_, Tg(null, a)) : (Cf(), t.child = e.child, t.flags |= 128, null);
				if (bf(t), l8(o)) {
					if (r = o.nextSibling && o.nextSibling.dataset) var l = r.dgst;
					return (r = l) !== "" && (a = Error(i(419)), a.stack = "", a.digest = r, cu({
						value: a,
						source: null,
						stack: null
					})), m_(e, t, c);
				}
				if (yg || gu(e, t, c, !1), r = (c & e.childLanes) !== 0, yg || r) {
					if (pf.current !== null) return m_(e, t, c);
					if ((r = dy) !== null && (a = _n(r, c)) !== 0 && a !== s.retryLane) throw s.retryLane = a, xc(e, a), y2(r, e, a), vg;
					return c8(o) || i4(), m_(e, t, c);
				}
				return c8(o) ? (t.flags |= 192, t.child = e.child, null) : (e = s.treeContext, Tl = d8(o.nextSibling), wl = t, R = !0, El = null, eu = !1, e !== null && Cl(t, e), t = f_(t, a.children), t.flags |= 0x8001000, t);
			}(e, t, o, s, r, l, c, n);
		}
		return a ? (Cf(), a = r.fallback, o = t.mode, c = e.child, l = c.sibling, r = tl(c, {
			mode: "hidden",
			children: r.children
		}), r.subtreeFlags = c.subtreeFlags & 0x47f00000, l === null ? (a = il(a, o, n, null), a.flags |= 2) : a = tl(l, a), a.return = t, r.return = t, r.sibling = a, t.child = r, Tg(null, r), r = t.child, (a = e.child.memoizedState) === null ? a = l_(n) : ((o = a.cachePool) === null ? o = ld() : (c = B._currentValue, o = o.parent === c ? o : {
			parent: c,
			pool: c
		}), a = {
			baseLanes: a.baseLanes | n,
			cachePool: o
		}), r.memoizedState = a, r.childLanes = u_(e, s, n), t.memoizedState = c_, Tg(e.child, r)) : (bf(t), n = e.child, e = n.sibling, n = tl(n, {
			mode: "visible",
			children: r.children
		}), n.return = t, n.sibling = null, e !== null && ((s = t.deletions) === null ? (t.deletions = [e], t.flags |= 16) : s.push(e)), t.child = n, t.memoizedState = null, n);
	}
	function f_(e, t) {
		return t = p_({
			mode: "visible",
			children: t
		}, e.mode), t.return = e, e.child = t;
	}
	function p_(e, t) {
		return e = Ec(22, e, null, t), e.lanes = 0, e;
	}
	function m_(e, t, n) {
		return Td(t, e.child, null, n), e = f_(t, t.pendingProps.children), e.flags |= 2, t.memoizedState = null, e;
	}
	function h_(e, t, n) {
		e.lanes |= t;
		var r = e.alternate;
		r !== null && (r.lanes |= t), mu(e.return, t, n);
	}
	function g_(e) {
		for (var t = null; e !== null;) {
			var n = e.alternate;
			n !== null && tp(n) === null && (t = e), e = e.sibling;
		}
		return t;
	}
	function __(e, t, n, r, i, a) {
		var o = e.memoizedState;
		o === null ? e.memoizedState = {
			isBackwards: t,
			rendering: null,
			renderingStartTime: 0,
			last: r,
			tail: n,
			tailMode: i,
			treeForkCount: a
		} : (o.isBackwards = t, o.rendering = null, o.renderingStartTime = 0, o.last = r, o.tail = n, o.tailMode = i, o.treeForkCount = a);
	}
	function v_(e) {
		var t = e.child;
		for (e.child = null; t !== null;) {
			var n = t.sibling;
			t.sibling = e.child, e.child = t, t = n;
		}
	}
	function y_(e, t, n) {
		var r = t.pendingProps, i = r.revealOrder, a = r.tail;
		r = r.children;
		var o = Tf.current;
		if (t.flags & 128) return Ef(t, o), null;
		var s = !!(o & 2);
		if (s ? (o = o & 1 | 2, t.flags |= 128) : o &= 1, Ef(t, o), i === "backwards" && e !== null ? (v_(e), bg(e, t, r, n), v_(e)) : bg(e, t, r, n), r = R ? pl : 0, !s && e !== null && e.flags & 128) e: for (e = t.child; e !== null;) {
			if (e.tag === 13) e.memoizedState !== null && h_(e, n, t);
			else if (e.tag === 19) h_(e, n, t);
			else if (e.child !== null) {
				e.child.return = e, e = e.child;
				continue;
			}
			if (e === t) break;
			for (; e.sibling === null;) {
				if (e.return === null || e.return === t) break e;
				e = e.return;
			}
			e.sibling.return = e.return, e = e.sibling;
		}
		switch (i) {
			case "backwards":
				(n = g_(t.child)) === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null, v_(t)), __(t, !0, i, null, a, r);
				break;
			case "unstable_legacy-backwards":
				for (n = null, i = t.child, t.child = null; i !== null;) {
					if ((e = i.alternate) !== null && tp(e) === null) {
						t.child = i;
						break;
					}
					e = i.sibling, i.sibling = n, n = i, i = e;
				}
				__(t, !0, n, null, a, r);
				break;
			case "together":
				__(t, !1, null, null, void 0, r);
				break;
			case "independent":
				t.memoizedState = null;
				break;
			default: (n = g_(t.child)) === null ? (i = t.child, t.child = null) : (i = n.sibling, n.sibling = null), __(t, !1, i, n, a, r);
		}
		return t.child;
	}
	function b_(e, t, n) {
		var r = t.pendingProps;
		return fu(t, t.type, r.value), bg(e, t, r.children, n), t.child;
	}
	function x_(e, t, n) {
		if (e !== null && (t.dependencies = e.dependencies), vy |= t.lanes, (n & t.childLanes) === 0) {
			if (e !== null) {
				if (gu(e, t, n, !1), (n & t.childLanes) === 0) return null;
			} else return null;
		}
		if (e !== null && t.child !== e.child) throw Error(i(153));
		if (t.child !== null) {
			for (e = t.child, n = tl(e, e.pendingProps), t.child = n, n.return = t; e.sibling !== null;) e = e.sibling, n = n.sibling = tl(e, e.pendingProps), n.return = t;
			n.sibling = null;
		}
		return t.child;
	}
	function S_(e, t) {
		return (e.lanes & t) !== 0 || !!((e = e.dependencies) !== null && z(e));
	}
	function C_(e, t, n) {
		if (e !== null) {
			if (e.memoizedProps !== t.pendingProps) yg = !0;
			else {
				if (!S_(e, n) && !(t.flags & 128)) return yg = !1, function(e, t, n) {
					switch (t.tag) {
						case 3:
							at(t, t.stateNode.containerInfo), fu(t, B, e.memoizedState.cache), ou();
							break;
						case 27:
						case 5:
							ot(t);
							break;
						case 4:
							at(t, t.stateNode.containerInfo);
							break;
						case 10:
							fu(t, t.type, t.memoizedProps.value);
							break;
						case 31:
							if (t.memoizedState !== null) return t.flags |= 128, xf(t), null;
							break;
						case 13:
							var r = t.memoizedState;
							if (r !== null) {
								if (r.dehydrated !== null) return bf(t), t.flags |= 128, null;
								r = gu(e, t, n, !1);
								var i = t.child.childLanes;
								return r || (n & i) !== 0 ? d_(e, t, n) : (bf(t), (e = x_(e, t, n)) === null ? null : e.sibling);
							}
							bf(t);
							break;
						case 19:
							if (t.flags & 128) return y_(e, t, n);
							if (i = !!(e.flags & 128), r = (n & t.childLanes) !== 0, r ||= (gu(e, t, n, !1), (n & t.childLanes) !== 0), i) {
								if (r) return y_(e, t, n);
								t.flags |= 128;
							}
							if ((i = t.memoizedState) !== null && (i.rendering = null, i.tail = null, i.lastEffect = null), Ef(t, Tf.current), r) break;
							return null;
						case 22: return t.lanes = 0, wg(e, t, n, t.pendingProps);
						case 24: fu(t, B, e.memoizedState.cache);
					}
					return x_(e, t, n);
				}(e, t, n);
				yg = !!(e.flags & 131072);
			}
		} else yg = !1, R && t.flags & 1048576 && bl(t, pl, t.index);
		switch (t.lanes = 0, t.tag) {
			case 16:
				e: {
					var r = t.pendingProps;
					if (e = hd(t.elementType), t.type = e, typeof e == "function") el(e) ? (r = cg(e, r), t.tag = 1, t = o_(null, t, e, r, n)) : (t.tag = 0, t = i_(null, t, e, r, n));
					else {
						if (e != null) {
							var a = e.$$typeof;
							if (a === ue) {
								t.tag = 11, t = xg(null, t, e, r, n);
								break e;
							}
							if (a === pe) {
								t.tag = 14, t = Sg(null, t, e, r, n);
								break e;
							}
							if (a === le) {
								t.tag = 10, t.type = e, t = b_(null, t, n);
								break e;
							}
						}
						throw t = Ce(e) || e, Error(i(306, t, ""));
					}
				}
				return t;
			case 0: return i_(e, t, t.type, t.pendingProps, n);
			case 1: return r = t.type, a = cg(r, t.pendingProps), o_(e, t, r, a, n);
			case 3:
				e: {
					if (at(t, t.stateNode.containerInfo), e === null) throw Error(i(387));
					r = t.pendingProps;
					var o = t.memoizedState;
					a = o.element, nf(e, t), uf(t, r, null, n);
					var s = t.memoizedState;
					if (r = s.cache, fu(t, B, r), r !== o.cache && hu(t, [B], n, !0), lf(), r = s.element, o.isDehydrated) {
						if (o = {
							element: r,
							isDehydrated: !1,
							cache: s.cache
						}, t.updateQueue.baseState = o, t.memoizedState = o, t.flags & 256) {
							t = s_(e, t, r, n);
							break e;
						}
						if (r !== a) {
							a = ll(Error(i(424)), t), cu(a), t = s_(e, t, r, n);
							break e;
						}
						for (e = (e = t.stateNode.containerInfo).nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, Tl = d8(e.firstChild), wl = t, R = !0, El = null, eu = !0, n = Ed(t, null, r, n), t.child = n; n;) n.flags = n.flags & -3 | 0x8001000, n = n.sibling;
					} else {
						if (ou(), r === a) {
							t = x_(e, t, n);
							break e;
						}
						bg(e, t, r, n);
					}
					t = t.child;
				}
				return t;
			case 26: return r_(e, t), e === null ? (n = w8(t.type, null, t.pendingProps, null)) ? t.memoizedState = n : R || (t.stateNode = v6(t.type, t.pendingProps, O.current, t)) : t.memoizedState = w8(t.type, e.memoizedProps, t.pendingProps, e.memoizedState), null;
			case 27: return ot(t), e === null && R && (r = t.stateNode = h8(t.type, t.pendingProps, O.current), wl = t, eu = !0, a = Tl, eb(t.type) ? (f8 = a, Tl = d8(r.firstChild)) : Tl = a), bg(e, t, t.pendingProps.children, n), r_(e, t), e === null && (t.flags |= 4194304), t.child;
			case 5: return e === null && R && ((a = r = Tl) && ((r = a8(r, t.type, t.pendingProps, eu)) === null ? a = !1 : (t.stateNode = r, wl = t, Tl = d8(r.firstChild), eu = !1, a = !0)), a || nu(t)), ot(t), a = t.type, o = t.pendingProps, s = e === null ? null : e.memoizedProps, r = o.children, y6(a, o) ? r = null : s !== null && y6(a, s) && (t.flags |= 32), t.memoizedState !== null && (a = fp(e, t, hp, null, null, n), Cx._currentValue = a), r_(e, t), bg(e, t, r, n), t.child;
			case 6: return e === null && R && ((e = n = Tl) && ((n = o8(n, t.pendingProps, eu)) === null ? e = !1 : (t.stateNode = n, wl = t, Tl = null, e = !0)), e || nu(t)), null;
			case 13: return d_(e, t, n);
			case 4: return at(t, t.stateNode.containerInfo), r = t.pendingProps, e === null ? t.child = Td(t, null, r, n) : bg(e, t, r, n), t.child;
			case 11: return xg(e, t, t.type, t.pendingProps, n);
			case 7: return r = t.pendingProps, r_(e, t), bg(e, t, r, n), t.child;
			case 8:
			case 12: return bg(e, t, t.pendingProps.children, n), t.child;
			case 10: return b_(e, t, n);
			case 9: return a = t.type._context, r = t.pendingProps.children, _u(t), a = vu(a), r = r(a), t.flags |= 1, bg(e, t, r, n), t.child;
			case 14: return Sg(e, t, t.type, t.pendingProps, n);
			case 15: return Cg(e, t, t.type, t.pendingProps, n);
			case 19: return y_(e, t, n);
			case 31: return n_(e, t, n);
			case 22: return wg(e, t, n, t.pendingProps);
			case 24: return _u(t), r = vu(B), e === null ? ((a = cd()) === null && (a = dy, o = wu(), a.pooledCache = o, o.refCount++, o !== null && (a.pooledCacheLanes |= n), a = o), t.memoizedState = {
				parent: r,
				cache: a
			}, tf(t), fu(t, B, a)) : ((e.lanes & n) !== 0 && (nf(e, t), uf(t, null, null, n), lf()), a = e.memoizedState, o = t.memoizedState, a.parent === r ? (r = o.cache, fu(t, B, r), r !== a.cache && hu(t, [B], n, !0)) : (a = {
				parent: r,
				cache: r
			}, t.memoizedState = a, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = a), fu(t, B, r))), bg(e, t, t.pendingProps.children, n), t.child;
			case 30: return t.stateNode === null && (t.stateNode = {
				autoName: null,
				paired: null,
				clones: null,
				ref: null
			}), (r = t.pendingProps).name != null && r.name !== "auto" ? t.flags |= e === null ? 18882560 : 18874368 : R && xl(t), e !== null && e.memoizedProps.name !== r.name ? t.flags |= 4194816 : r_(e, t), bg(e, t, r.children, n), t.child;
			case 29: throw t.pendingProps;
		}
		throw Error(i(156, t.tag));
	}
	function w_(e) {
		e.flags |= 4;
	}
	function T_(e, t, n, r, i) {
		var a;
		if ((a = !!(e.mode & 32)) && (a = n === null ? dx(t, r) : dx(t, r) && (r.src !== n.src || r.srcSet !== n.srcSet)), a) {
			if (e.flags |= 16777216, (i & 335544128) === i) {
				if (e.stateNode.complete) e.flags |= 8192;
				else if (t4()) e.flags |= 8192;
				else throw gd = fd, dd;
			}
		} else e.flags &= -16777217;
	}
	function E_(e, t) {
		if (t.type !== "stylesheet" || t.state.loading & 4) e.flags &= -16777217;
		else if (e.flags |= 16777216, !fx(t)) {
			if (t4()) e.flags |= 8192;
			else throw gd = fd, dd;
		}
	}
	function e1(e, t) {
		t !== null && (e.flags |= 4), e.flags & 16384 && (t = e.tag === 22 ? 536870912 : fn(), e.lanes |= t, Sy |= t);
	}
	function t1(e, t) {
		if (!R) switch (e.tailMode) {
			case "visible": break;
			case "collapsed":
				for (var n = e.tail, r = null; n !== null;) n.alternate !== null && (r = n), n = n.sibling;
				r === null ? t || e.tail === null ? e.tail = null : e.tail.sibling = null : r.sibling = null;
				break;
			default:
				for (t = e.tail, n = null; t !== null;) t.alternate !== null && (n = t), t = t.sibling;
				n === null ? e.tail = null : n.sibling = null;
		}
	}
	function n1(e) {
		var t = e.alternate !== null && e.alternate.child === e.child, n = 0, r = 0;
		if (t) for (var i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags & 0x47f00000, r |= i.flags & 0x47f00000, i.return = e, i = i.sibling;
		else for (i = e.child; i !== null;) n |= i.lanes | i.childLanes, r |= i.subtreeFlags, r |= i.flags, i.return = e, i = i.sibling;
		return e.subtreeFlags |= r, e.childLanes = n, t;
	}
	function r1(e, t, n) {
		var r = t.pendingProps;
		switch (Sl(t), t.tag) {
			case 16:
			case 15:
			case 0:
			case 11:
			case 7:
			case 8:
			case 12:
			case 9:
			case 14:
			case 1: return n1(t), null;
			case 3: return n = t.stateNode, r = null, e !== null && (r = e.memoizedState.cache), t.memoizedState.cache !== r && (t.flags |= 2048), pu(B), k(), n.pendingContext && (n.context = n.pendingContext, n.pendingContext = null), (e === null || e.child === null) && (au(t) ? w_(t) : e === null || e.memoizedState.isDehydrated && !(t.flags & 256) || (t.flags |= 1024, su())), n1(t), null;
			case 26:
				var a = t.type, o = t.memoizedState;
				return e === null ? (w_(t), o === null ? (n1(t), T_(t, a, null, r, n)) : (n1(t), E_(t, o))) : o ? o === e.memoizedState ? (n1(t), t.flags &= -16777217) : (w_(t), n1(t), E_(t, o)) : ((e = e.memoizedProps) !== r && w_(t), n1(t), T_(t, a, e, r, n)), null;
			case 27:
				if (st(t), n = O.current, a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && w_(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return n1(t), t.subtreeFlags &= -33554433, null;
					}
					e = nt.current, au(t) ? ru(t, e) : (e = h8(a, r, n), t.stateNode = e, w_(t));
				}
				return n1(t), t.subtreeFlags &= -33554433, null;
			case 5:
				if (st(t), a = t.type, e !== null && t.stateNode != null) e.memoizedProps !== r && w_(t);
				else {
					if (!r) {
						if (t.stateNode === null) throw Error(i(166));
						return n1(t), t.subtreeFlags &= -33554433, null;
					}
					if (o = nt.current, au(t)) ru(t, o);
					else {
						var s = h6(O.current);
						switch (o) {
							case 1:
								o = s.createElementNS("http://www.w3.org/2000/svg", a);
								break;
							case 2:
								o = s.createElementNS("http://www.w3.org/1998/Math/MathML", a);
								break;
							default: switch (a) {
								case "svg":
									o = s.createElementNS("http://www.w3.org/2000/svg", a);
									break;
								case "math":
									o = s.createElementNS("http://www.w3.org/1998/Math/MathML", a);
									break;
								case "script":
									o = s.createElement("div"), o.innerHTML = "<script><\/script>", o = o.removeChild(o.firstChild);
									break;
								case "select":
									o = typeof r.is == "string" ? s.createElement("select", { is: r.is }) : s.createElement("select"), r.multiple ? o.multiple = !0 : r.size && (o.size = r.size);
									break;
								default: o = typeof r.is == "string" ? s.createElement(a, { is: r.is }) : s.createElement(a);
							}
						}
						o[Cn] = t, o[wn] = r;
						e: for (s = t.child; s !== null;) {
							if (s.tag === 5 || s.tag === 6) o.appendChild(s.stateNode);
							else if (s.tag !== 4 && s.tag !== 27 && s.child !== null) {
								s.child.return = s, s = s.child;
								continue;
							}
							if (s === t) break;
							for (; s.sibling === null;) {
								if (s.return === null || s.return === t) break e;
								s = s.return;
							}
							s.sibling.return = s.return, s = s.sibling;
						}
						switch (t.stateNode = o, l6(o, a, r), a) {
							case "button":
							case "input":
							case "select":
							case "textarea":
								r = !!r.autoFocus;
								break;
							case "img":
								r = !0;
								break;
							default: r = !1;
						}
						r && w_(t);
					}
				}
				return n1(t), t.subtreeFlags &= -33554433, T_(t, t.type, e === null ? null : e.memoizedProps, t.pendingProps, n), null;
			case 6:
				if (e && t.stateNode != null) e.memoizedProps !== r && w_(t);
				else {
					if (typeof r != "string" && t.stateNode === null) throw Error(i(166));
					if (e = O.current, au(t)) {
						if (e = t.stateNode, n = t.memoizedProps, r = null, (a = wl) !== null) switch (a.tag) {
							case 27:
							case 5: r = a.memoizedProps;
						}
						e[Cn] = t, (e = !!(e.nodeValue === n || r !== null && !0 === r.suppressHydrationWarning || s6(e.nodeValue, n))) || nu(t, !0);
					} else e = h6(e).createTextNode(r), e[Cn] = t, t.stateNode = e;
				}
				return n1(t), null;
			case 31:
				if (n = t.memoizedState, e === null || e.memoizedState !== null) {
					if (r = au(t), n !== null) {
						if (e === null) {
							if (!r) throw Error(i(318));
							if (e = t.memoizedState, !(e = e === null ? null : e.dehydrated)) throw Error(i(557));
							e[Cn] = t;
						} else ou(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						n1(t), e = !1;
					} else n = su(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = n), e = !0;
					if (!e) return t.flags & 256 ? (wf(t), t) : (wf(t), null);
					if (t.flags & 128) throw Error(i(558));
				}
				return n1(t), null;
			case 13:
				if (r = t.memoizedState, e === null || e.memoizedState !== null && e.memoizedState.dehydrated !== null) {
					if (a = au(t), r !== null && r.dehydrated !== null) {
						if (e === null) {
							if (!a) throw Error(i(318));
							if (a = t.memoizedState, !(a = a === null ? null : a.dehydrated)) throw Error(i(317));
							a[Cn] = t;
						} else ou(), !(t.flags & 128) && (t.memoizedState = null), t.flags |= 4;
						n1(t), a = !1;
					} else a = su(), e !== null && e.memoizedState !== null && (e.memoizedState.hydrationErrors = a), a = !0;
					if (!a) return t.flags & 256 ? (wf(t), t) : (wf(t), null);
				}
				return wf(t), t.flags & 128 ? (t.lanes = n, t) : (n = r !== null, e = e !== null && e.memoizedState !== null, n && (r = t.child, a = null, r.alternate !== null && r.alternate.memoizedState !== null && r.alternate.memoizedState.cachePool !== null && (a = r.alternate.memoizedState.cachePool.pool), o = null, r.memoizedState !== null && r.memoizedState.cachePool !== null && (o = r.memoizedState.cachePool.pool), o !== a && (r.flags |= 2048)), n !== e && n && (t.child.flags |= 8192), e1(t, t.updateQueue), n1(t), null);
			case 4: return k(), e === null && w3(t.stateNode.containerInfo), t.flags |= 67108864, n1(t), null;
			case 10: return pu(t.type), n1(t), null;
			case 19:
				if (ep(t), (r = t.memoizedState) === null) return n1(t), null;
				if (a = !!(t.flags & 128), (o = r.rendering) === null) {
					if (a) t1(r, !1);
					else {
						if (_y !== 0 || e !== null && e.flags & 128) for (e = t.child; e !== null;) {
							if ((o = tp(e)) !== null) {
								for (t.flags |= 128, t1(r, !1), e = o.updateQueue, t.updateQueue = e, e1(t, e), t.subtreeFlags = 0, e = n, n = t.child; n !== null;) nl(n, e), n = n.sibling;
								return Ef(t, Tf.current & 1 | 2), R && yl(t, r.treeForkCount), t.child;
							}
							e = e.sibling;
						}
						r.tail !== null && _t() > t2 && (t.flags |= 128, a = !0, t1(r, !1), t.lanes = 4194304);
					}
				} else {
					if (!a) {
						if ((e = tp(o)) !== null) {
							if (t.flags |= 128, a = !0, e = e.updateQueue, t.updateQueue = e, e1(t, e), t1(r, !0), r.tail === null && r.tailMode !== "collapsed" && r.tailMode !== "visible" && !o.alternate && !R) return n1(t), null;
						} else 2 * _t() - r.renderingStartTime > t2 && n !== 536870912 && (t.flags |= 128, a = !0, t1(r, !1), t.lanes = 4194304);
					}
					r.isBackwards ? (o.sibling = t.child, t.child = o) : ((e = r.last) === null ? t.child = o : e.sibling = o, r.last = o);
				}
				if (r.tail !== null) {
					e = r.tail;
					e: {
						for (n = e; n !== null;) {
							if (n.alternate !== null) {
								n = !1;
								break e;
							}
							n = n.sibling;
						}
						n = !0;
					}
					return r.rendering = e, r.tail = e.sibling, r.renderingStartTime = _t(), e.sibling = null, o = Tf.current, o = a ? o & 1 | 2 : o & 1, r.tailMode === "visible" || r.tailMode === "collapsed" || !n || R ? Ef(t, o) : (n = o, D(vf, t), D(Tf, n), yf === null && (yf = t)), R && yl(t, r.treeForkCount), e;
				}
				return n1(t), null;
			case 22:
			case 23: return wf(t), _f(), r = t.memoizedState !== null, e === null ? r && (t.flags |= 8192) : e.memoizedState !== null !== r && (t.flags |= 8192), r ? n & 536870912 && !(t.flags & 128) && (n1(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : n1(t), (n = t.updateQueue) !== null && e1(t, n.retryQueue), n = null, e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), r = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (r = t.memoizedState.cachePool.pool), r !== n && (t.flags |= 2048), e !== null && E(sd), null;
			case 24: return n = null, e !== null && (n = e.memoizedState.cache), t.memoizedState.cache !== n && (t.flags |= 2048), pu(B), n1(t), null;
			case 25: return null;
			case 30: return t.flags |= 33554432, n1(t), null;
		}
		throw Error(i(156, t.tag));
	}
	function i1(e, t) {
		switch (Sl(t), t.tag) {
			case 1: return (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 3: return pu(B), k(), (e = t.flags) & 65536 && !(e & 128) ? (t.flags = e & -65537 | 128, t) : null;
			case 26:
			case 27:
			case 5: return st(t), null;
			case 31:
				if (t.memoizedState !== null) {
					if (wf(t), t.alternate === null) throw Error(i(340));
					ou();
				}
				return (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 13:
				if (wf(t), (e = t.memoizedState) !== null && e.dehydrated !== null) {
					if (t.alternate === null) throw Error(i(340));
					ou();
				}
				return (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 19: return ep(t), (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, (e = t.memoizedState) !== null && (e.rendering = null, e.tail = null), t.flags |= 4, t) : null;
			case 4: return k(), null;
			case 10: return pu(t.type), null;
			case 22:
			case 23: return wf(t), _f(), e !== null && E(sd), (e = t.flags) & 65536 ? (t.flags = e & -65537 | 128, t) : null;
			case 24: return pu(B), null;
			default: return null;
		}
	}
	function a1(e, t) {
		switch (Sl(t), t.tag) {
			case 3:
				pu(B), k();
				break;
			case 26:
			case 27:
			case 5:
				st(t);
				break;
			case 4:
				k();
				break;
			case 31:
				t.memoizedState !== null && wf(t);
				break;
			case 13:
				wf(t);
				break;
			case 19:
				ep(t);
				break;
			case 10:
				pu(t.type);
				break;
			case 22:
			case 23:
				wf(t), _f(), e !== null && E(sd);
				break;
			case 24: pu(B);
		}
	}
	function o1(e, t) {
		try {
			var n = t.updateQueue, r = n === null ? null : n.lastEffect;
			if (r !== null) {
				var i = r.next;
				n = i;
				do {
					if ((n.tag & e) === e) {
						r = void 0;
						var a = n.create, o = n.inst;
						r = a(), o.destroy = r;
					}
					n = n.next;
				} while (n !== i);
			}
		} catch (e) {
			C4(t, t.return, e);
		}
	}
	function s1(e, t, n) {
		try {
			var r = t.updateQueue, i = r === null ? null : r.lastEffect;
			if (i !== null) {
				var a = i.next;
				r = a;
				do {
					if ((r.tag & e) === e) {
						var o = r.inst, s = o.destroy;
						if (s !== void 0) {
							o.destroy = void 0, i = t;
							var c = n, l = s;
							try {
								l();
							} catch (e) {
								C4(i, c, e);
							}
						}
					}
					r = r.next;
				} while (r !== a);
			}
		} catch (e) {
			C4(t, t.return, e);
		}
	}
	function c1(e) {
		var t = e.updateQueue;
		if (t !== null) {
			var n = e.stateNode;
			try {
				ff(t, n);
			} catch (t) {
				C4(e, e.return, t);
			}
		}
	}
	function l1(e, t, n) {
		n.props = cg(e.type, e.memoizedProps), n.state = e.memoizedState;
		try {
			n.componentWillUnmount();
		} catch (n) {
			C4(e, t, n);
		}
	}
	function u1(e, t) {
		try {
			var n = e.ref;
			if (n !== null) {
				switch (e.tag) {
					case 26:
					case 27:
					case 5:
						var r = e.stateNode;
						break;
					case 30:
						var i = e.stateNode, a = dc(e.memoizedProps, i);
						(i.ref === null || i.ref.name !== a) && (i.ref = db(a)), r = i.ref;
						break;
					case 7:
						if (e.stateNode === null) {
							var o = new fb(e);
							d(e.child, !1, e8, o, void 0, void 0), e.stateNode = o;
						}
						r = e.stateNode;
						break;
					default: r = e.stateNode;
				}
				typeof n == "function" ? e.refCleanup = n(r) : n.current = r;
			}
		} catch (n) {
			C4(e, t, n);
		}
	}
	function d1(e, t) {
		var n = e.ref, r = e.refCleanup;
		if (n !== null) {
			if (typeof r == "function") try {
				r();
			} catch (n) {
				C4(e, t, n);
			} finally {
				e.refCleanup = null, (e = e.alternate) != null && (e.refCleanup = null);
			}
			else if (typeof n == "function") try {
				n(null);
			} catch (n) {
				C4(e, t, n);
			}
			else n.current = null;
		}
	}
	function f1(e, t) {
		if ((e.tag === 5 || e.tag === 27 || e.tag === 6) && e.alternate === null && t !== null) for (var n = 0; n < t.length; n++) n8(e.stateNode, t[n]);
	}
	function p1(e) {
		for (var t = e.return; t !== null && (g1(t) && n8(e.stateNode, t.stateNode), !h1(t));) t = t.return;
	}
	function m1(e) {
		for (var t = e.return; t !== null && (g1(t) && r8(e.stateNode, t.stateNode), !h1(t));) t = t.return;
	}
	function h1(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 27;
	}
	function g1(e) {
		return e && e.tag === 7 && e.stateNode !== null;
	}
	function _1(e) {
		var t = e.type, n = e.memoizedProps, r = e.stateNode;
		try {
			switch (t) {
				case "button":
				case "input":
				case "select":
				case "textarea":
					n.autoFocus && r.focus();
					break;
				case "img": n.src ? r.src = n.src : n.srcSet && (r.srcset = n.srcSet);
			}
		} catch (t) {
			C4(e, e.return, t);
		}
	}
	function v1(e, t, n) {
		try {
			var r = e.stateNode;
			d6(r, e.type, n, t), r[wn] = t;
		} catch (t) {
			C4(e, e.return, t);
		}
	}
	function y1(e) {
		return e.tag === 5 || e.tag === 3 || e.tag === 26 || e.tag === 27 && eb(e.type) || e.tag === 4;
	}
	function b1(e) {
		e: for (;;) {
			for (; e.sibling === null;) {
				if (e.return === null || y1(e.return)) return null;
				e = e.return;
			}
			for (e.sibling.return = e.return, e = e.sibling; e.tag !== 5 && e.tag !== 6 && e.tag !== 18;) {
				if (e.tag === 27 && eb(e.type) || e.flags & 2 || e.child === null || e.tag === 4) continue e;
				e.child.return = e, e = e.child;
			}
			if (!(e.flags & 2)) return e.stateNode;
		}
	}
	function x1(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? (n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).insertBefore(i, t) : ((t = n.nodeType === 9 ? n.body : n.nodeName === "HTML" ? n.ownerDocument.body : n).appendChild(i), (n = n._reactRootContainer) != null || t.onclick !== null || (t.onclick = hi)), f1(e, r), F = !0;
		else if (i !== 4 && (i === 27 && (f1(e, r), r = null, eb(e.type) && (n = e.stateNode, t = null)), (e = e.child) !== null)) for (x1(e, t, n, r), e = e.sibling; e !== null;) x1(e, t, n, r), e = e.sibling;
	}
	function S1(e, t, n, r) {
		var i = e.tag;
		if (i === 5 || i === 6) i = e.stateNode, t ? n.insertBefore(i, t) : n.appendChild(i), f1(e, r), F = !0;
		else if (i !== 4 && (i === 27 && (f1(e, r), r = null, eb(e.type) && (n = e.stateNode)), (e = e.child) !== null)) for (S1(e, t, n, r), e = e.sibling; e !== null;) S1(e, t, n, r), e = e.sibling;
	}
	function C1(e) {
		var t = e.stateNode, n = e.memoizedProps;
		try {
			for (var r = e.type, i = t.attributes; i.length;) t.removeAttributeNode(i[0]);
			l6(t, r, n), t[Cn] = e, t[wn] = n;
		} catch (t) {
			C4(e, e.return, t);
		}
	}
	var w1 = !1, T1 = null;
	function E1(e) {
		(e.tag === 30 || e.subtreeFlags & 33554432) && (w1 = !0);
	}
	var e0 = null;
	function t0() {
		var e = e0;
		return e0 = null, e;
	}
	var n0 = 0;
	function r0(e, t, n, r, i) {
		return n0 = 0, i0(e.child, t, n, r, i);
	}
	function i0(e, t, n, r, i) {
		for (var a = !1; e !== null;) {
			if (e.tag === 5) {
				var o = e.stateNode;
				if (r !== null) {
					var s = ob(o);
					r.push(s), s.view && (a = !0);
				} else a || ob(o).view && (a = !0);
				w1 = !0, rb(o, n0 === 0 ? t : t + "_" + n0, n), n0++;
			} else e.tag === 22 && e.memoizedState !== null || e.tag === 30 && i || i0(e.child, t, n, r, i) && (a = !0);
			e = e.sibling;
		}
		return a;
	}
	function a0(e, t) {
		for (; e !== null;) e.tag === 5 ? ib(e.stateNode, e.memoizedProps) : e.tag === 22 && e.memoizedState !== null || e.tag === 30 && t || a0(e.child, t), e = e.sibling;
	}
	function o0(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if ((e.tag !== 22 || e.memoizedState === null) && (o0(e), e.tag === 30 && e.flags & 18874368 && e.stateNode.paired)) {
				var t = e.memoizedProps;
				if (t.name == null || t.name === "auto") throw Error(i(544));
				var n = t.name;
				(t = pc(t.default, t.share)) !== "none" && (r0(e, n, t, null, !1) || a0(e.child, !1));
			}
			e = e.sibling;
		}
	}
	function s0(e, t) {
		if (e.tag === 30) {
			var n = e.stateNode, r = e.memoizedProps, i = dc(r, n), a = pc(r.default, n.paired ? r.share : r.enter);
			a === "none" ? o0(e) : r0(e, i, a, null, !1) ? (o0(e), n.paired || t || v2(e, r.onEnter)) : a0(e.child, !1);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) s0(e, t), e = e.sibling;
		else o0(e);
	}
	function c0(e) {
		if (T1 !== null && T1.size !== 0) {
			var t = T1;
			if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
				if (e.tag !== 22 || e.memoizedState === null) {
					if (e.tag === 30 && e.flags & 18874368) {
						var n = e.memoizedProps, r = n.name;
						if (r != null && r !== "auto") {
							var i = t.get(r);
							if (i !== void 0) {
								var a = pc(n.default, n.share);
								if (a !== "none" && (r0(e, r, a, null, !1) ? (a = e.stateNode, i.paired = a, a.paired = i, v2(e, n.onShare)) : a0(e.child, !1)), t.delete(r), t.size === 0) break;
							}
						}
					}
					c0(e);
				}
				e = e.sibling;
			}
		}
	}
	function l0(e) {
		if (e.tag === 30) {
			var t = e.memoizedProps, n = dc(t, e.stateNode), r = T1 === null ? void 0 : T1.get(n), i = pc(t.default, r === void 0 ? t.exit : t.share);
			i !== "none" && (r0(e, n, i, null, !1) ? r === void 0 ? v2(e, t.onExit) : (i = e.stateNode, r.paired = i, i.paired = r, T1.delete(n), v2(e, t.onShare)) : a0(e.child, !1)), T1 !== null && c0(e);
		} else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) l0(e), e = e.sibling;
		else T1 !== null && c0(e);
	}
	function u0(e) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var t = e.memoizedProps, n = dc(t, e.stateNode);
				t = pc(t.default, t.update), e.flags &= -5, t !== "none" && r0(e, n, t, e.memoizedState = [], !1);
			} else e.subtreeFlags & 33554432 && u0(e);
			e = e.sibling;
		}
	}
	function d0(e) {
		if (e.subtreeFlags & 18874368) for (e = e.child; e !== null;) {
			if (e.tag !== 22 || e.memoizedState === null) {
				if (e.tag === 30 && e.flags & 18874368) {
					var t = e.stateNode;
					t.paired !== null && (t.paired = null, a0(e.child, !1));
				}
				d0(e);
			}
			e = e.sibling;
		}
	}
	function f0(e) {
		if (e.tag === 30) e.stateNode.paired = null, a0(e.child, !1), d0(e);
		else if (e.subtreeFlags & 33554432) for (e = e.child; e !== null;) f0(e), e = e.sibling;
		else d0(e);
	}
	function p0(e) {
		for (e = e.child; e !== null;) e.tag === 30 ? a0(e.child, !1) : e.subtreeFlags & 33554432 && p0(e), e = e.sibling;
	}
	function m0(e, t, n, r, i, a, o) {
		for (var s = !1; t !== null;) {
			if (t.tag === 5) {
				var c = t.stateNode;
				if (a !== null && n0 < a.length) {
					var l = a[n0], u = ob(c);
					(l.view || u.view) && (s = !0);
					var d;
					if (d = !(e.flags & 4)) {
						if (u.clip) d = !0;
						else {
							d = l.rect;
							var f = u.rect;
							d = d.y !== f.y || d.x !== f.x || d.height !== f.height || d.width !== f.width;
						}
					}
					d && (e.flags |= 4), u.abs ? u = !l.abs : (l = l.rect, u = u.rect, u = l.height !== u.height || l.width !== u.width), u && (e.flags |= 32);
				} else e.flags |= 32;
				e.flags & 4 && rb(c, n0 === 0 ? n : n + "_" + n0, i), s && e.flags & 4 || (e0 === null && (e0 = []), e0.push(c, n0 === 0 ? r : r + "_" + n0, t.memoizedProps)), n0++;
			} else (t.tag !== 22 || t.memoizedState === null) && (t.tag === 30 && o ? e.flags |= t.flags & 32 : m0(e, t.child, n, r, i, a, o) && (s = !0));
			t = t.sibling;
		}
		return s;
	}
	function h0(e, t) {
		for (e = e.child; e !== null;) {
			if (e.tag === 30) {
				var n = e.memoizedProps, r = e.stateNode, i = dc(n, r), a = pc(n.default, n.update);
				if (t) {
					r = r.clones;
					var o = r === null ? null : r.map(sb);
				} else o = e.memoizedState, e.memoizedState = null;
				r = e;
				var s = e.child;
				n0 = 0, i = m0(r, s, i, i, a, o, !1), e.flags & 4 && i && (t || v2(e, n.onUpdate));
			} else e.subtreeFlags & 33554432 && h0(e, t);
			e = e.sibling;
		}
	}
	var g0 = !1, q = !1, _0 = !1, v0 = !1, y0 = typeof WeakSet == "function" ? WeakSet : Set, b0 = null, x0 = !1, S0 = !1, C0 = !1, w0 = !1;
	function T0(e, t, n) {
		if (e = e.containerInfo, p6 = r5, e = hs(e), L(e)) {
			if ("selectionStart" in e) var r = {
				start: e.selectionStart,
				end: e.selectionEnd
			};
			else e: {
				r = (r = e.ownerDocument) && r.defaultView || window;
				var i = r.getSelection && r.getSelection();
				if (i && i.rangeCount !== 0) {
					r = i.anchorNode;
					var a = i.anchorOffset, o = i.focusNode;
					i = i.focusOffset;
					try {
						r.nodeType, o.nodeType;
					} catch {
						r = null;
						break e;
					}
					var s = 0, c = -1, l = -1, u = 0, d = 0, f = e, p = null;
					t: for (;;) {
						for (var m; f !== r || a !== 0 && f.nodeType !== 3 || (c = s + a), f !== o || i !== 0 && f.nodeType !== 3 || (l = s + i), f.nodeType === 3 && (s += f.nodeValue.length), (m = f.firstChild) !== null;) p = f, f = m;
						for (;;) {
							if (f === e) break t;
							if (p === r && ++u === a && (c = s), p === o && ++d === i && (l = s), (m = f.nextSibling) !== null) break;
							f = p, p = f.parentNode;
						}
						f = m;
					}
					r = c === -1 || l === -1 ? null : {
						start: c,
						end: l
					};
				} else r = null;
			}
			r ||= {
				start: 0,
				end: 0
			};
		} else r = null;
		for (m6 = {
			focusedElem: e,
			selectionRange: r
		}, r5 = !1, n = (n & 335544064) === n, b0 = t, t = n ? 9270 : 1024; b0 !== null;) {
			if (e = b0, n && (r = e.deletions) !== null) for (a = 0; a < r.length; a++) n && l0(r[a]);
			if (e.alternate === null && e.flags & 2) n && E1(e), E0(n);
			else {
				if (e.tag === 22) {
					if (r = e.alternate, e.memoizedState !== null) {
						r !== null && r.memoizedState === null && n && l0(r), E0(n);
						continue;
					}
					if (r !== null && r.memoizedState !== null) {
						n && E1(e), E0(n);
						continue;
					}
				}
				r = e.child, (e.subtreeFlags & t) !== 0 && r !== null ? (r.return = e, b0 = r) : (n && u0(e), E0(n));
			}
		}
		T1 = null;
	}
	function E0(e) {
		for (; b0 !== null;) {
			var t = b0, n = e, r = t.alternate, a = t.flags;
			switch (t.tag) {
				case 0:
				case 11:
				case 15: break;
				case 1:
					if (a & 1024 && r !== null) {
						n = void 0, a = r.memoizedProps, r = r.memoizedState;
						var o = t.stateNode;
						try {
							var s = cg(t.type, a);
							n = o.getSnapshotBeforeUpdate(s, r), o.__reactInternalSnapshotBeforeUpdate = n;
						} catch (e) {
							C4(t, t.return, e);
						}
					}
					break;
				case 3:
					if (a & 1024) {
						if (r = t.stateNode.containerInfo, (n = r.nodeType) === 9) i8(r);
						else if (n === 1) switch (r.nodeName) {
							case "HEAD":
							case "HTML":
							case "BODY":
								i8(r);
								break;
							default: r.textContent = "";
						}
					}
					break;
				case 5:
				case 26:
				case 27:
				case 6:
				case 4:
				case 17: break;
				case 30:
					n && r !== null && (n = dc(r.memoizedProps, r.stateNode), a = t.memoizedProps, (a = pc(a.default, a.update)) !== "none" && r0(r, n, a, r.memoizedState = [], !0));
					break;
				default: if (a & 1024) throw Error(i(163));
			}
			if ((r = t.sibling) !== null) {
				r.return = t.return, b0 = r;
				break;
			}
			b0 = t.return;
		}
	}
	function ev(e, t, n) {
		var r = n.flags;
		switch (n.tag) {
			case 0:
			case 11:
			case 15:
				yv(e, n), r & 4 && o1(5, n);
				break;
			case 1:
				if (yv(e, n), r & 4) {
					if (e = n.stateNode, t === null) try {
						e.componentDidMount();
					} catch (e) {
						C4(n, n.return, e);
					}
					else {
						var i = cg(n.type, t.memoizedProps);
						t = t.memoizedState;
						try {
							e.componentDidUpdate(i, t, e.__reactInternalSnapshotBeforeUpdate);
						} catch (e) {
							C4(n, n.return, e);
						}
					}
				}
				r & 64 && c1(n), r & 512 && u1(n, n.return);
				break;
			case 3:
				if (yv(e, n), r & 64 && (e = n.updateQueue) !== null) {
					if (t = null, n.child !== null) switch (n.child.tag) {
						case 27:
						case 5:
						case 1: t = n.child.stateNode;
					}
					try {
						ff(e, t);
					} catch (e) {
						C4(n, n.return, e);
					}
				}
				break;
			case 27: t === null && r & 4 && C1(n);
			case 26:
			case 5:
				yv(e, n), t === null && r & 4 && _1(n), r & 512 && u1(n, n.return);
				break;
			case 12:
				yv(e, n);
				break;
			case 31:
				yv(e, n), r & 4 && lv(e, n);
				break;
			case 13:
				yv(e, n), r & 4 && uv(e, n), r & 64 && (e = n.memoizedState) !== null && (e = e.dehydrated) !== null && (n = e3.bind(null, n), u8(e, n));
				break;
			case 22:
				if (!(r = n.memoizedState !== null || g0)) {
					var a = t !== null && t.memoizedState !== null || q;
					t = g0, i = q, g0 = r, (q = a) && !i ? (r = 2, n.subtreeFlags & 8772 && (r |= 1), xv(e, n, r)) : yv(e, n), g0 = t, q = i;
				}
				break;
			case 30:
				yv(e, n), r & 512 && u1(n, n.return);
				break;
			case 7: r & 512 && u1(n, n.return);
			default: yv(e, n);
		}
	}
	function tv(e, t) {
		for (e = e.child; e !== null;) nv(e, t), e = e.sibling;
	}
	function nv(e, t) {
		switch (e.tag) {
			case 5:
			case 26:
				try {
					var n = e.stateNode;
					if (t) {
						var r = n.style;
						typeof r.setProperty == "function" ? r.setProperty("display", "none", "important") : r.display = "none";
					} else {
						var i = e.stateNode, a = e.memoizedProps.style, o = a != null && a.hasOwnProperty("display") ? a.display : null;
						i.style.display = o == null || typeof o == "boolean" ? "" : ("" + o).trim();
					}
				} catch (t) {
					C4(e, e.return, t);
				}
				rv(e, t);
				break;
			case 6:
				try {
					e.stateNode.nodeValue = t ? "" : e.memoizedProps, F = !0;
				} catch (t) {
					C4(e, e.return, t);
				}
				break;
			case 18:
				try {
					var s = e.stateNode;
					t ? nb(s, !0) : nb(e.stateNode, !1);
				} catch (t) {
					C4(e, e.return, t);
				}
				break;
			case 22:
			case 23:
				e.memoizedState === null && tv(e, t);
				break;
			default: tv(e, t);
		}
	}
	function rv(e, t) {
		if (e.subtreeFlags & 67108864) for (e = e.child; e !== null;) {
			e: {
				var n = e, r = t;
				switch (n.tag) {
					case 4:
						nv(n, r);
						break e;
					case 22:
						n.memoizedState === null && rv(n, r);
						break e;
					default: rv(n, r);
				}
			}
			e = e.sibling;
		}
	}
	function iv(e) {
		var t = e.alternate;
		t !== null && (e.alternate = null, iv(t)), e.child = null, e.deletions = null, e.sibling = null, e.tag === 5 && (t = e.stateNode) !== null && ar(t), e.stateNode = null, e.return = null, e.dependencies = null, e.memoizedProps = null, e.memoizedState = null, e.pendingProps = null, e.stateNode = null, e.updateQueue = null;
	}
	var av = null, ov = !1;
	function sv(e, t, n) {
		for (n = n.child; n !== null;) cv(e, t, n), n = n.sibling;
	}
	function cv(e, t, n) {
		if (P && typeof P.onCommitFiberUnmount == "function") try {
			P.onCommitFiberUnmount(N, n);
		} catch {}
		switch (n.tag) {
			case 26:
				q || d1(n, t), sv(e, t, n), n.memoizedState ? n.memoizedState.count-- : n.stateNode && !q && (n = n.stateNode).parentNode.removeChild(n);
				break;
			case 27:
				q || d1(n, t), m1(n);
				var r = av, i = ov;
				eb(n.type) && (av = n.stateNode, ov = !1), sv(e, t, n), g8(n.stateNode, n.type, n.memoizedProps), av = r, ov = i;
				break;
			case 5: q || d1(n, t), m1(n);
			case 6:
				if (n.tag === 6 && m1(n), r = av, i = ov, av = null, sv(e, t, n), av = r, ov = i, av !== null) {
					if (ov) try {
						(av.nodeType === 9 ? av.body : av.nodeName === "HTML" ? av.ownerDocument.body : av).removeChild(n.stateNode), F = !0;
					} catch (e) {
						C4(n, t, e);
					}
					else try {
						av.removeChild(n.stateNode), F = !0;
					} catch (e) {
						C4(n, t, e);
					}
				}
				break;
			case 18:
				av !== null && (ov ? (e = av, tb(e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e, n.stateNode), t7(e)) : tb(av, n.stateNode));
				break;
			case 4:
				r = av, i = ov, av = n.stateNode.containerInfo, ov = !0, sv(e, t, n), av = r, ov = i;
				break;
			case 0:
			case 11:
			case 14:
			case 15:
				s1(2, n, t), q || s1(4, n, t), sv(e, t, n);
				break;
			case 1:
				q || (d1(n, t), typeof (r = n.stateNode).componentWillUnmount == "function" && l1(n, t, r)), sv(e, t, n);
				break;
			case 21:
				sv(e, t, n);
				break;
			case 22:
				q = (r = q) || n.memoizedState !== null, sv(e, t, n), q = r;
				break;
			case 30:
				d1(n, t), sv(e, t, n);
				break;
			case 7:
				q || d1(n, t), sv(e, t, n);
				break;
			default: sv(e, t, n);
		}
	}
	function lv(e, t) {
		if (t.memoizedState === null && (e = t.alternate) !== null && (e = e.memoizedState) !== null) {
			e = e.dehydrated;
			try {
				t7(e);
			} catch (e) {
				C4(t, t.return, e);
			}
		}
	}
	function uv(e, t) {
		if (t.memoizedState === null && (e = t.alternate) !== null && (e = e.memoizedState) !== null && (e = e.dehydrated) !== null) try {
			t7(e);
		} catch (e) {
			C4(t, t.return, e);
		}
	}
	function dv(e, t) {
		var n = function(e) {
			switch (e.tag) {
				case 31:
				case 13:
				case 19:
					var t = e.stateNode;
					return t === null && (t = e.stateNode = new y0()), t;
				case 22: return e = e.stateNode, (t = e._retryCache) === null && (t = e._retryCache = new y0()), t;
				default: throw Error(i(435, e.tag));
			}
		}(e);
		t.forEach(function(t) {
			if (!n.has(t)) {
				n.add(t);
				var r = t3.bind(null, e, t);
				t.then(r, r);
			}
		});
	}
	function fv(e, t, n) {
		var r = t.deletions;
		if (r !== null) for (var a = 0; a < r.length; a++) {
			var o = r[a], s = e, c = t, l = c;
			e: for (; l !== null;) {
				switch (l.tag) {
					case 27:
						if (eb(l.type)) {
							av = l.stateNode, ov = !1;
							break e;
						}
						break;
					case 5:
						av = l.stateNode, ov = !1;
						break e;
					case 3:
					case 4:
						av = l.stateNode.containerInfo, ov = !0;
						break e;
				}
				l = l.return;
			}
			if (av === null) throw Error(i(160));
			cv(s, c, o), av = null, ov = !1, (s = o.alternate) !== null && (s.return = null), o.return = null;
		}
		if (t.subtreeFlags & 13886) for (t = t.child; t !== null;) mv(t, e, n), t = t.sibling;
	}
	var pv = null;
	function mv(e, t, n) {
		var r = e.alternate, a = e.flags;
		switch (e.tag) {
			case 0:
			case 11:
			case 14:
			case 15:
				if (a & 4 && (r = e.updateQueue, (r = r === null ? null : r.events) !== null)) for (var o = 0; o < r.length; o++) {
					var s = r[o];
					s.ref.impl = s.nextImpl;
				}
				fv(t, e, n), hv(e), a & 4 && (s1(3, e, e.return), o1(3, e), s1(5, e, e.return));
				break;
			case 1:
				fv(t, e, n), hv(e), a & 512 && (q || r === null || d1(r, r.return)), a & 64 && g0 && (e = e.updateQueue) !== null && (t = e.callbacks) !== null && (n = e.shared.hiddenCallbacks, e.shared.hiddenCallbacks = n === null ? t : n.concat(t));
				break;
			case 26:
				if (o = pv, fv(t, e, n), hv(e), a & 512 && (q || r === null || d1(r, r.return)), a & 4) {
					if (a = r === null ? null : r.memoizedState, n = e.memoizedState, r === null) {
						if (n === null) {
							if (e.stateNode === null) {
								if (g0) e.stateNode = v6(e.type, e.memoizedProps, t.containerInfo, e);
								else {
									e: {
										t = e.type, n = e.memoizedProps, a = o.ownerDocument || o;
										t: switch (t) {
											case "title":
												(!(r = a.getElementsByTagName("title")[0]) || r[rr] || r[Cn] || r.namespaceURI === "http://www.w3.org/2000/svg" || r.hasAttribute("itemprop")) && (r = a.createElement(t), a.head.insertBefore(r, a.querySelector("head > title"))), l6(r, t, n), r[Cn] = e, ur(r), t = r;
												break e;
											case "link":
												if (o = lx("link", "href", a).get(t + (n.href || ""))) {
													for (s = 0; s < o.length; s++) if ((r = o[s]).getAttribute("href") === (n.href == null || n.href === "" ? null : n.href) && r.getAttribute("rel") === (n.rel == null ? null : n.rel) && r.getAttribute("title") === (n.title == null ? null : n.title) && r.getAttribute("crossorigin") === (n.crossOrigin == null ? null : n.crossOrigin)) {
														o.splice(s, 1);
														break t;
													}
												}
												r = a.createElement(t), l6(r, t, n), a.head.appendChild(r);
												break;
											case "meta":
												if (o = lx("meta", "content", a).get(t + (n.content || ""))) {
													for (s = 0; s < o.length; s++) if ((r = o[s]).getAttribute("content") === (n.content == null ? null : "" + n.content) && r.getAttribute("name") === (n.name == null ? null : n.name) && r.getAttribute("property") === (n.property == null ? null : n.property) && r.getAttribute("http-equiv") === (n.httpEquiv == null ? null : n.httpEquiv) && r.getAttribute("charset") === (n.charSet == null ? null : n.charSet)) {
														o.splice(s, 1);
														break t;
													}
												}
												r = a.createElement(t), l6(r, t, n), a.head.appendChild(r);
												break;
											default: throw Error(i(468, t));
										}
										r[Cn] = e, ur(r), t = r;
									}
									e.stateNode = t;
								}
							} else g0 || ux(o, e.type, e.stateNode);
						} else e.stateNode = ix(o, n, e.memoizedProps);
					} else a === n ? n === null && e.stateNode !== null && v1(e, e.memoizedProps, r.memoizedProps) : (a === null ? (t = r.stateNode) === null || q || t.parentNode.removeChild(t) : a.count--, n === null ? g0 || ux(o, e.type, e.stateNode) : ix(o, n, e.memoizedProps));
				}
				break;
			case 27:
				fv(t, e, n), hv(e), a & 512 && (q || r === null || d1(r, r.return)), r !== null && a & 4 && v1(e, e.memoizedProps, r.memoizedProps);
				break;
			case 5:
				if (o = _0, _0 = !1, fv(t, e, n), _0 = o, hv(e), a & 512 && (q || r === null || d1(r, r.return)), e.flags & 32) {
					t = e.stateNode;
					try {
						si(t, ""), F = !0;
					} catch (t) {
						C4(e, e.return, t);
					}
				}
				a & 4 && e.stateNode != null && (t = e.memoizedProps, v1(e, t, r === null ? t : r.memoizedProps)), a & 1024 && (v0 = !0);
				break;
			case 6:
				if (fv(t, e, n), hv(e), a & 4) {
					if (e.stateNode === null) throw Error(i(162));
					t = e.memoizedProps, n = e.stateNode;
					try {
						n.nodeValue = t, F = !0;
					} catch (t) {
						C4(e, e.return, t);
					}
				}
				break;
			case 3:
				if (F = !1, cx = null, o = pv, pv = b8(t.containerInfo), fv(t, e, n), pv = o, hv(e), a & 4 && r !== null && r.memoizedState.isDehydrated) try {
					t7(t.containerInfo);
				} catch (t) {
					C4(e, e.return, t);
				}
				v0 && (v0 = !1, gv(e)), F = !1;
				break;
			case 4:
				a = _0, _0 = g0, r = yr(), o = pv, pv = b8(e.stateNode.containerInfo), fv(t, e, n), hv(e), pv = o, F && S0 && (C0 = !0), F = r, _0 = a;
				break;
			case 12:
				fv(t, e, n), hv(e);
				break;
			case 31:
				fv(t, e, n), hv(e), a & 4 && (t = e.updateQueue) !== null && (e.updateQueue = null, dv(e, t));
				break;
			case 13:
				fv(t, e, n), hv(e), e.child.flags & 8192 && e.memoizedState !== null != (r !== null && r.memoizedState !== null) && (Ey = _t()), a & 4 && (t = e.updateQueue) !== null && (e.updateQueue = null, dv(e, t));
				break;
			case 22:
				o = e.memoizedState !== null, s = r !== null && r.memoizedState !== null;
				var c = g0, l = q, u = _0;
				g0 = c || o, _0 = u || o, q = l || s, fv(t, e, n), q = l, _0 = u, g0 = c, hv(e), a & 8192 && (t = e.stateNode, t._visibility = o ? t._visibility & -2 : t._visibility | 1, !o || r === null || s || g0 || q || (t = s || q, n = g0, r = q, g0 = o || g0, q = t, bv(e, 2), g0 = n, q = r), !o && _0 || tv(e, o)), a & 4 && (t = e.updateQueue) !== null && (n = t.retryQueue) !== null && (t.retryQueue = null, dv(e, n));
				break;
			case 19:
				fv(t, e, n), hv(e), a & 4 && (t = e.updateQueue) !== null && (e.updateQueue = null, dv(e, t));
				break;
			case 30:
				a & 512 && (q || r === null || d1(r, r.return)), a = yr(), o = S0, s = (n & 335544064) === n, c = e.memoizedProps, S0 = s && pc(c.default, c.update) !== "none", fv(t, e, n), hv(e), s && r !== null && F && (e.flags |= 4), S0 = o, F = a;
				break;
			case 21: break;
			case 7: a & 512 && (q || r === null || d1(r, r.return)), r && r.stateNode !== null && (r.stateNode._fragmentFiber = e);
			default: fv(t, e, n), hv(e);
		}
	}
	function hv(e) {
		var t = e.flags;
		if (t & 2) {
			try {
				for (var n, r = e.return; r !== null;) {
					if (y1(r)) {
						n = r;
						break;
					}
					r = r.return;
				}
				r = null;
				for (var a = e.return; a !== null;) {
					if (g1(a)) {
						var o = a.stateNode;
						r === null ? r = [o] : r.push(o);
					}
					if (h1(a)) break;
					a = a.return;
				}
				var s = r;
				if (n == null) throw Error(i(160));
				switch (n.tag) {
					case 27:
						var c = n.stateNode;
						S1(e, b1(e), c, s);
						break;
					case 5:
						var l = n.stateNode;
						n.flags & 32 && (si(l, ""), n.flags &= -33), S1(e, b1(e), l, s);
						break;
					case 3:
					case 4:
						var u = n.stateNode.containerInfo;
						x1(e, b1(e), u, s);
						break;
					default: throw Error(i(161));
				}
			} catch (t) {
				C4(e, e.return, t);
			}
			e.flags &= -3;
		}
		t & 4096 && (e.flags &= -4097);
	}
	function gv(e) {
		if (e.subtreeFlags & 1024) for (e = e.child; e !== null;) {
			var t = e;
			gv(t), t.tag === 5 && t.flags & 1024 && (t = t.stateNode, r5 = !0, t.reset(), r5 = !1), e = e.sibling;
		}
	}
	function _v(e, t) {
		if (t.subtreeFlags & 9270) for (t = t.child; t !== null;) vv(t, e), t = t.sibling;
		else h0(t, !1);
	}
	function vv(e, t) {
		var n = e.alternate;
		if (n === null) s0(e, !1);
		else switch (e.tag) {
			case 3:
				if (w0 = x0 = !1, t0(), _v(t, e), !x0 && !C0) {
					if ((e = e0) !== null) for (var r = 0; r < e.length; r += 3) {
						n = e[r];
						var i = e[r + 1];
						ib(n, e[r + 2]), (n = n.ownerDocument.documentElement) !== null && n.animate({
							opacity: [0, 0],
							pointerEvents: ["none", "none"]
						}, {
							duration: 0,
							fill: "forwards",
							pseudoElement: "::view-transition-group(" + i + ")"
						});
					}
					e = t.containerInfo, (e = e.nodeType === 9 ? e.documentElement : e.ownerDocument.documentElement) !== null && e.style.viewTransitionName === "" && (e.style.viewTransitionName = "none", e.animate({
						opacity: [0, 0],
						pointerEvents: ["none", "none"]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition-group(root)"
					}), e.animate({
						width: [0, 0],
						height: [0, 0]
					}, {
						duration: 0,
						fill: "forwards",
						pseudoElement: "::view-transition"
					})), w0 = !0;
				}
				e0 = null;
				break;
			case 5:
				_v(t, e);
				break;
			case 4:
				r = x0, x0 = !1, _v(t, e), x0 && (C0 = !0), x0 = r;
				break;
			case 22:
				e.memoizedState === null && (n.memoizedState === null ? _v(t, e) : s0(e, !1));
				break;
			case 30:
				r = x0, i = t0(), x0 = !1, _v(t, e), x0 && (e.flags |= 4);
				var a = e.memoizedProps, o = e.stateNode;
				t = dc(a, o), o = dc(n.memoizedProps, o);
				var s = pc(a.default, a.update);
				s === "none" ? t = !1 : (a = n.memoizedState, n.memoizedState = null, n = e.child, n0 = 0, t = m0(e, n, t, o, s, a, !0), n0 !== (a === null ? 0 : a.length) && (e.flags |= 32)), e.flags & 4 && t ? (v2(e, e.memoizedProps.onUpdate), e0 = i) : i !== null && (i.push.apply(i, e0), e0 = i), x0 = e.flags & 32 ? !0 : r;
				break;
			default: _v(t, e);
		}
	}
	function yv(e, t) {
		if (t.subtreeFlags & 8772) for (t = t.child; t !== null;) ev(e, t.alternate, t), t = t.sibling;
	}
	function bv(e, t) {
		for (e = e.child; e !== null;) {
			var n = e, r = t;
			switch (n.tag) {
				case 0:
				case 11:
				case 14:
				case 15:
					s1(4, n, n.return), bv(n, r);
					break;
				case 1:
					d1(n, n.return);
					var i = n.stateNode;
					typeof i.componentWillUnmount == "function" && l1(n, n.return, i), bv(n, r);
					break;
				case 27: r & 2 && g8(n.stateNode, n.type, n.memoizedProps);
				case 5:
					d1(n, n.return), n.tag !== 5 && n.tag !== 27 || m1(n), bv(n, r);
					break;
				case 6:
					m1(n);
					break;
				case 26:
					d1(n, n.return), i = n.stateNode, n.memoizedState !== null || i === null || q || i.parentNode.removeChild(i), bv(n, r);
					break;
				case 22:
					n.memoizedState === null && bv(n, r);
					break;
				case 30:
					d1(n, n.return), bv(n, r);
					break;
				case 7: d1(n, n.return);
				default: bv(n, r);
			}
			e = e.sibling;
		}
	}
	function xv(e, t, n) {
		for (n = t.subtreeFlags & 8772 ? n : n & -2, t = t.child; t !== null;) {
			var r = t.alternate, i = e, a = t, o = a.flags, s = !!(n & 1);
			switch (a.tag) {
				case 0:
				case 11:
				case 15:
					xv(i, a, n), o1(4, a);
					break;
				case 1:
					if (xv(i, a, n), r = a, typeof (i = r.stateNode).componentDidMount == "function") try {
						i.componentDidMount();
					} catch (e) {
						C4(r, r.return, e);
					}
					if (r = a, (i = r.updateQueue) !== null) {
						var c = r.stateNode;
						try {
							var l = i.shared.hiddenCallbacks;
							if (l !== null) for (i.shared.hiddenCallbacks = null, i = 0; i < l.length; i++) df(l[i], c);
						} catch (e) {
							C4(r, r.return, e);
						}
					}
					s && o & 64 && c1(a), u1(a, a.return);
					break;
				case 27: n & 2 && C1(a);
				case 5:
					a.tag !== 5 && a.tag !== 27 || p1(a), xv(i, a, n), s && r === null && o & 4 && _1(a), u1(a, a.return);
					break;
				case 6:
					p1(a);
					break;
				case 26:
					c = a.stateNode, a.memoizedState !== null || c === null || g0 || ux(b8(c.ownerDocument), a.type, c), xv(i, a, n), s && r === null && o & 4 && _1(a), u1(a, a.return);
					break;
				case 12:
					xv(i, a, n);
					break;
				case 31:
					xv(i, a, n), s && o & 4 && lv(i, a);
					break;
				case 13:
					xv(i, a, n), s && o & 4 && uv(i, a);
					break;
				case 22:
					a.memoizedState === null && xv(i, a, n), u1(a, a.return);
					break;
				case 30:
					xv(i, a, n), u1(a, a.return);
					break;
				case 7: u1(a, a.return);
				default: xv(i, a, n);
			}
			t = t.sibling;
		}
	}
	function Sv(e, t) {
		var n = null;
		e !== null && e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== n && (e != null && e.refCount++, n != null && Tu(n));
	}
	function Cv(e, t) {
		e = null, t.alternate !== null && (e = t.alternate.memoizedState.cache), (t = t.memoizedState.cache) !== e && (t.refCount++, e != null && Tu(e));
	}
	function wv(e, t, n, r) {
		var i = (n & 335544064) === n;
		if (t.subtreeFlags & (i ? 10262 : 10256)) for (t = t.child; t !== null;) Tv(e, t, n, r), t = t.sibling;
		else i && p0(t);
	}
	function Tv(e, t, n, r) {
		var i = (n & 335544064) === n;
		i && t.alternate === null && t.return !== null && t.return.alternate !== null && f0(t);
		var a = t.flags;
		switch (t.tag) {
			case 0:
			case 11:
			case 15:
				wv(e, t, n, r), a & 2048 && o1(9, t);
				break;
			case 1:
				wv(e, t, n, r);
				break;
			case 3:
				wv(e, t, n, r), i && w0 && (e = e.containerInfo, (e = e.nodeType === 9 ? e.body : e.nodeName === "HTML" ? e.ownerDocument.body : e).style.viewTransitionName === "root" && (e.style.viewTransitionName = ""), (e = e.ownerDocument.documentElement) !== null && e.style.viewTransitionName === "none" && (e.style.viewTransitionName = "")), a & 2048 && (a = null, t.alternate !== null && (a = t.alternate.memoizedState.cache), (t = t.memoizedState.cache) !== a && (t.refCount++, a != null && Tu(a)));
				break;
			case 12:
				if (a & 2048) {
					wv(e, t, n, r), a = t.stateNode;
					try {
						var o = t.memoizedProps, s = o.id, c = o.onPostCommit;
						typeof c == "function" && c(s, t.alternate === null ? "mount" : "update", a.passiveEffectDuration, -0);
					} catch (e) {
						C4(t, t.return, e);
					}
				} else wv(e, t, n, r);
				break;
			case 31:
			case 13:
				wv(e, t, n, r);
				break;
			case 23: break;
			case 22:
				o = t.stateNode, s = t.alternate, t.memoizedState === null ? (i && s !== null && s.memoizedState !== null && f0(t), o._visibility & 2 ? wv(e, t, n, r) : (o._visibility |= 2, Ev(e, t, n, r, !!(t.subtreeFlags & 10256)))) : (i && s !== null && s.memoizedState === null && f0(s), o._visibility & 2 ? wv(e, t, n, r) : ey(e, t)), a & 2048 && Sv(s, t);
				break;
			case 24:
				wv(e, t, n, r), a & 2048 && Cv(t.alternate, t);
				break;
			case 30:
				i && (a = t.alternate) !== null && (a0(a.child, !0), a0(t.child, !0)), wv(e, t, n, r);
				break;
			default: wv(e, t, n, r);
		}
	}
	function Ev(e, t, n, r, i) {
		for (i &&= !!(t.subtreeFlags & 10256), t = t.child; t !== null;) {
			var a = e, o = t, s = n, c = r, l = o.flags;
			switch (o.tag) {
				case 0:
				case 11:
				case 15:
					Ev(a, o, s, c, i), o1(8, o);
					break;
				case 23: break;
				case 22:
					var u = o.stateNode;
					o.memoizedState === null ? (u._visibility |= 2, Ev(a, o, s, c, i)) : u._visibility & 2 ? Ev(a, o, s, c, i) : ey(a, o), i && l & 2048 && Sv(o.alternate, o);
					break;
				case 24:
					Ev(a, o, s, c, i), i && l & 2048 && Cv(o.alternate, o);
					break;
				default: Ev(a, o, s, c, i);
			}
			t = t.sibling;
		}
	}
	function ey(e, t) {
		if (t.subtreeFlags & 10256) for (t = t.child; t !== null;) {
			var n = e, r = t, i = r.flags;
			switch (r.tag) {
				case 22:
					ey(n, r), i & 2048 && Sv(r.alternate, r);
					break;
				case 24:
					ey(n, r), i & 2048 && Cv(r.alternate, r);
					break;
				default: ey(n, r);
			}
			t = t.sibling;
		}
	}
	var ty = 8192;
	function ny(e, t, n) {
		if (e.subtreeFlags & ty) for (e = e.child; e !== null;) ry(e, t, n), e = e.sibling;
	}
	function ry(e, t, n) {
		switch (e.tag) {
			case 26:
				ny(e, t, n), e.flags & ty && (e.memoizedState === null ? (e = e.stateNode, (t & 335544128) === t && mx(n, e)) : hx(n, pv, e.memoizedState, e.memoizedProps));
				break;
			case 5:
				ny(e, t, n), e.flags & ty && (e = e.stateNode, (t & 335544128) === t && mx(n, e));
				break;
			case 3:
			case 4:
				var r = pv;
				pv = b8(e.stateNode.containerInfo), ny(e, t, n), pv = r;
				break;
			case 22:
				e.memoizedState === null && ((r = e.alternate) !== null && r.memoizedState !== null ? (r = ty, ty = 16777216, ny(e, t, n), ty = r) : ny(e, t, n));
				break;
			case 30:
				if ((e.flags & ty) !== 0 && (r = e.memoizedProps.name) != null && r !== "auto") {
					var i = e.stateNode;
					i.paired = null, T1 === null && (T1 = /* @__PURE__ */ new Map()), T1.set(r, i);
				}
				ny(e, t, n);
				break;
			default: ny(e, t, n);
		}
	}
	function iy(e) {
		var t = e.alternate;
		if (t !== null && (e = t.child) !== null) {
			t.child = null;
			do
				t = e.sibling, e.sibling = null, e = t;
			while (e !== null);
		}
	}
	function ay(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				b0 = r, cy(r, e);
			}
			iy(e);
		}
		if (e.subtreeFlags & 10256) for (e = e.child; e !== null;) oy(e), e = e.sibling;
	}
	function oy(e) {
		switch (e.tag) {
			case 0:
			case 11:
			case 15:
				ay(e), e.flags & 2048 && s1(9, e, e.return);
				break;
			case 3:
			case 12:
				ay(e);
				break;
			case 22:
				var t = e.stateNode;
				e.memoizedState !== null && t._visibility & 2 && (e.return === null || e.return.tag !== 13) ? (t._visibility &= -3, sy(e)) : ay(e);
				break;
			default: ay(e);
		}
	}
	function sy(e) {
		var t = e.deletions;
		if (e.flags & 16) {
			if (t !== null) for (var n = 0; n < t.length; n++) {
				var r = t[n];
				b0 = r, cy(r, e);
			}
			iy(e);
		}
		for (e = e.child; e !== null;) {
			switch ((t = e).tag) {
				case 0:
				case 11:
				case 15:
					s1(8, t, t.return), sy(t);
					break;
				case 22:
					(n = t.stateNode)._visibility & 2 && (n._visibility &= -3, sy(t));
					break;
				default: sy(t);
			}
			e = e.sibling;
		}
	}
	function cy(e, t) {
		for (; b0 !== null;) {
			var n = b0;
			switch (n.tag) {
				case 0:
				case 11:
				case 15:
					s1(8, n, t);
					break;
				case 23:
				case 22:
					if (n.memoizedState !== null && n.memoizedState.cachePool !== null) {
						var r = n.memoizedState.cachePool.pool;
						r != null && r.refCount++;
					}
					break;
				case 24: Tu(n.memoizedState.cache);
			}
			if ((r = n.child) !== null) r.return = n, b0 = r;
			else for (n = e; b0 !== null;) {
				r = b0;
				var i = r.sibling, a = r.return;
				if (iv(r), r === n) {
					b0 = null;
					break;
				}
				if (i !== null) {
					i.return = a, b0 = i;
					break;
				}
				b0 = a;
			}
		}
	}
	var ly = {
		getCacheForType: function(e) {
			var t = vu(B), n = t.data.get(e);
			return n === void 0 && (n = e(), t.data.set(e, n)), n;
		},
		cacheSignal: function() {
			return vu(B).controller.signal;
		}
	}, uy = typeof WeakMap == "function" ? WeakMap : Map, J = 0, dy = null, Y = null, X = 0, Z = 0, fy = null, py = !1, my = !1, hy = !1, gy = 0, _y = 0, vy = 0, yy = 0, by = 0, xy = 0, Sy = 0, Cy = null, wy = null, Ty = !1, Ey = 0, e2 = 0, t2 = 1e400, n2 = null, r2 = null, i2 = 0, a2 = null, o2 = null, s2 = 0, c2 = 0, l2 = null, u2 = null, d2 = null, f2 = null, p2 = null, m2 = 0, h2 = null;
	function g2() {
		return J & 2 && X !== 0 ? X & -X : w.T === null ? bn() : h3();
	}
	function _2() {
		if (xy === 0) {
			if (!(X & 536870912) || R) {
				var e = an;
				!((an <<= 1) & 3932160) && (an = 262144), xy = e;
			} else xy = 536870912;
		}
		return (e = vf.current) !== null && (e.flags |= 32), xy;
	}
	function v2(e, t) {
		if (t != null) {
			var n = e.stateNode, r = n.ref;
			r === null && (r = n.ref = db(dc(e.memoizedProps, n))), f2 === null && (f2 = []), f2.push(t.bind(null, r));
		}
	}
	function y2(e, t, n) {
		(e === dy && (Z === 2 || Z === 9) || e.cancelPendingCommit !== null) && (E2(e, 0), C2(e, X, xy, !1)), mn(e, n), J & 2 && e === dy || (e === dy && (!(J & 2) && (yy |= n), _y === 4 && C2(e, X, xy, !1)), c3(e));
	}
	function b2(e, t, n) {
		if (J & 6) throw Error(i(327));
		var r = !n && !(t & 127) && (t & e.expiredLanes) === 0 || ln(e, t), a = r ? function(e, t) {
			var n = J;
			J |= 2;
			var r = n4(), a = r4();
			dy !== e || X !== t ? (n2 = null, t2 = _t() + 500, E2(e, t)) : my = ln(e, t);
			e: do
				try {
					if (Z !== 0 && Y !== null) {
						t = Y;
						var o = fy;
						t: switch (Z) {
							case 1:
								Z = 0, fy = null, u4(e, t, o, 1);
								break;
							case 2:
							case 9:
								if (pd(o)) {
									Z = 0, fy = null, l4(t);
									break;
								}
								t = function() {
									Z !== 2 && Z !== 9 || dy !== e || (Z = 7), c3(e);
								}, o.then(t, t);
								break e;
							case 3:
								Z = 7;
								break e;
							case 4:
								Z = 5;
								break e;
							case 7:
								pd(o) ? (Z = 0, fy = null, l4(t)) : (Z = 0, fy = null, u4(e, t, o, 7));
								break;
							case 5:
								var s = null;
								switch (Y.tag) {
									case 26: s = Y.memoizedState;
									case 5:
									case 27:
										var c = Y;
										if (s ? fx(s) : c.stateNode.complete) {
											Z = 0, fy = null;
											var l = c.sibling;
											if (l !== null) Y = l;
											else {
												var u = c.return;
												u === null ? Y = null : (Y = u, d4(u));
											}
											break t;
										}
								}
								Z = 0, fy = null, u4(e, t, o, 5);
								break;
							case 6:
								Z = 0, fy = null, u4(e, t, o, 6);
								break;
							case 8:
								T2(), _y = 6;
								break e;
							default: throw Error(i(462));
						}
					}
					s4();
					break;
				} catch (t) {
					e4(e, t);
				}
			while (1);
			return du = uu = null, w.H = r, w.A = a, J = n, Y === null ? (dy = null, X = 0, vc(), _y) : 0;
		}(e, t) : a4(e, t, !0), o = r;
		do {
			if (a === 0) {
				my && !r && C2(e, t, 0, !1);
				break;
			}
			if (n = e.current.alternate, o && !S2(n)) a = a4(e, t, !1), o = !1;
			else {
				if (a === 2) {
					if (o = t, e.errorRecoveryDisabledLanes & o) var s = 0;
					else s = e.pendingLanes & -536870913, s = s === 0 ? s & 536870912 ? 536870912 : 0 : s;
					if (s !== 0) {
						t = s;
						e: {
							var c = e;
							a = Cy;
							var l = c.current.memoizedState.isDehydrated;
							if (l && (E2(c, s).flags |= 256), (s = a4(c, s, !1)) !== 2 && s !== 6) {
								if (hy && !l) {
									c.errorRecoveryDisabledLanes |= o, yy |= o, a = 4;
									break e;
								}
								o = wy, wy = a, o !== null && (wy === null ? wy = o : wy.push.apply(wy, o));
							}
							a = s;
						}
						if (o = !1, a !== 2) continue;
					}
				}
				if (a === 1) {
					E2(e, 0), C2(e, t, 0, !0);
					break;
				}
				e: {
					switch (r = e, o = a) {
						case 0:
						case 1: throw Error(i(345));
						case 4: if ((t & 4194048) !== t && (t & 62914560) !== t) break;
						case 6:
							C2(r, t, xy, !py);
							break e;
						case 2:
							wy = null;
							break;
						case 3:
						case 5: break;
						default: throw Error(i(329));
					}
					if ((t & 62914560) === t && (a = Ey + 300 - _t(), 10 < a)) {
						if (C2(r, t, xy, !py), cn(r, 0, !0) !== 0) break e;
						s2 = t, r.timeoutHandle = x6(x2.bind(null, r, n, wy, n2, Ty, t, xy, yy, Sy, py, o, "Throttled", -0, 0), a);
						break e;
					}
					x2(r, n, wy, n2, Ty, t, xy, yy, Sy, py, o, null, -0, 0);
				}
				break;
			}
		} while (1);
		c3(e);
	}
	function x2(e, t, n, r, i, a, o, s, c, l, u, d, f, p) {
		e.timeoutHandle = -1;
		var m = t.subtreeFlags, h = (a & 335544064) === a;
		d = null, (h || m & 8192 || (m & 16785408) == 16785408) && (d = {
			stylesheets: null,
			count: 0,
			imgCount: 0,
			imgBytes: 0,
			suspenseyImages: [],
			waitingForImages: !0,
			waitingForViewTransition: !1,
			unsuspend: hi
		}, T1 = null, ry(t, a, d), h && (m = d, h = e.containerInfo, (h = (h.nodeType === 9 ? h : h.ownerDocument).__reactViewTransition) != null && (m.count++, m.waitingForViewTransition = !0, m = vx.bind(m), h.finished.then(m, m))), m = (a & 62914560) === a ? Ey - _t() : (a & 4194048) === a ? e2 - _t() : 0, (m = function(e, t) {
			return e.stylesheets && e.count === 0 && xx(e, e.stylesheets), 0 < e.count || 0 < e.imgCount ? function(n) {
				var r = setTimeout(function() {
					if (e.stylesheets && xx(e, e.stylesheets), e.unsuspend) {
						var t = e.unsuspend;
						e.unsuspend = null, t();
					}
				}, 6e4 + t);
				0 < e.imgBytes && gx === 0 && (gx = 62500 * function() {
					if (typeof performance.getEntriesByType == "function") {
						for (var e = 0, t = 0, n = performance.getEntriesByType("resource"), r = 0; r < n.length; r++) {
							var i = n[r], a = i.transferSize, o = i.initiatorType, s = i.duration;
							if (a && s && f6(o)) {
								for (o = 0, s = i.responseEnd, r += 1; r < n.length; r++) {
									var c = n[r], l = c.startTime;
									if (l > s) break;
									var u = c.transferSize, d = c.initiatorType;
									u && f6(d) && (c = c.responseEnd, o += u * (c < s ? 1 : (s - l) / (c - l)));
								}
								if (--r, t += 8 * (a + o) / (i.duration / 1e3), e++, 10 < e) break;
							}
						}
						if (0 < e) return t / e / 1e6;
					}
					return navigator.connection && typeof (e = navigator.connection.downlink) == "number" ? e : 5;
				}());
				var i = setTimeout(function() {
					if (e.waitingForImages = !1, e.count === 0 && (e.stylesheets && xx(e, e.stylesheets), e.unsuspend)) {
						var t = e.unsuspend;
						e.unsuspend = null, t();
					}
				}, (e.imgBytes > gx ? 50 : 800) + t);
				return e.unsuspend = n, function() {
					e.unsuspend = null, clearTimeout(r), clearTimeout(i);
				};
			} : null;
		}(d, m)) !== null) ? (s2 = a, e.cancelPendingCommit = m(p4.bind(null, e, t, a, n, r, i, o, s, c, l, u, d, null, f, p)), C2(e, a, o, !l)) : p4(e, t, a, n, r, i, o, s, c, l, u, d);
	}
	function S2(e) {
		for (var t = e;;) {
			var n = t.tag;
			if ((n === 0 || n === 11 || n === 15) && t.flags & 16384 && (n = t.updateQueue) !== null && (n = n.stores) !== null) for (var r = 0; r < n.length; r++) {
				var i = n[r], a = i.getSnapshot;
				i = i.value;
				try {
					if (!ls(a(), i)) return !1;
				} catch {
					return !1;
				}
			}
			if (n = t.child, t.subtreeFlags & 16384 && n !== null) n.return = t, t = n;
			else {
				if (t === e) break;
				for (; t.sibling === null;) {
					if (t.return === null || t.return === e) return !0;
					t = t.return;
				}
				t.sibling.return = t.return, t = t.sibling;
			}
		}
		return !0;
	}
	function C2(e, t, n, r) {
		t = un(e, t), t &= ~by, t &= ~yy, e.suspendedLanes |= t, e.pingedLanes &= ~t, r && (e.warmLanes |= t), r = e.expirationTimes;
		for (var i = t; 0 < i;) {
			var a = 31 - en(i), o = 1 << a;
			r[a] = -1, i &= ~o;
		}
		n !== 0 && hn(e, n, t);
	}
	function w2() {
		return J & 6 ? !0 : (l3(0, !1), !1);
	}
	function T2() {
		if (Y !== null) {
			if (Z === 0) var e = Y.return;
			else e = Y, du = uu = null, vp(e), yd = null, bd = 0, e = Y;
			for (; e !== null;) a1(e.alternate, e), e = e.return;
			Y = null;
		}
	}
	function E2(e, t) {
		var n = e.timeoutHandle;
		return n !== -1 && (e.timeoutHandle = -1, S6(n)), (n = e.cancelPendingCommit) !== null && (e.cancelPendingCommit = null, n()), s2 = 0, T2(), dy = e, Y = n = tl(e.current, null), X = t, Z = 0, fy = null, py = !1, my = ln(e, t), hy = !1, Sy = xy = by = yy = vy = _y = 0, wy = Cy = null, Ty = !1, gy = un(e, t), vc(), n;
	}
	function e4(e, t) {
		G = null, w.H = eg, t === ud || t === U ? (t = _d(), Z = 3) : t === dd ? (t = _d(), Z = 4) : Z = t === vg ? 8 : typeof t == "object" && t && typeof t.then == "function" ? 6 : 1, fy = t, Y === null && (_y = 1, fg(e, ll(t, e.current)));
	}
	function t4() {
		var e = vf.current;
		return e === null ? !0 : (X & 4194048) === X ? yf === null : (X & 62914560) === X || X & 536870912 ? e === yf : !1;
	}
	function n4() {
		var e = w.H;
		return w.H = eg, e === null ? eg : e;
	}
	function r4() {
		var e = w.A;
		return w.A = ly, e;
	}
	function i4() {
		_y = 4, py || (X & 4194048) !== X && vf.current !== null || (my = !0), !(vy & 0x7ffffff) && !(yy & 0x7ffffff) || dy === null || C2(dy, X, xy, !1);
	}
	function a4(e, t, n) {
		var r = J;
		J |= 2;
		var i = n4(), a = r4();
		(dy !== e || X !== t) && (n2 = null, E2(e, t)), t = !1;
		var o = _y;
		e: do
			try {
				if (Z !== 0 && Y !== null) {
					var s = Y, c = fy;
					switch (Z) {
						case 8:
							T2(), o = 6;
							break e;
						case 3:
						case 2:
						case 9:
						case 6:
							vf.current === null && (t = !0);
							var l = Z;
							if (Z = 0, fy = null, u4(e, s, c, l), n && my) {
								o = 0;
								break e;
							}
							break;
						default: l = Z, Z = 0, fy = null, u4(e, s, c, l);
					}
				}
				o4(), o = _y;
				break;
			} catch (t) {
				e4(e, t);
			}
		while (1);
		return t && e.shellSuspendCounter++, du = uu = null, J = r, w.H = i, w.A = a, Y === null && (dy = null, X = 0, vc()), o;
	}
	function o4() {
		for (; Y !== null;) c4(Y);
	}
	function s4() {
		for (; Y !== null && !M();) c4(Y);
	}
	function c4(e) {
		var t = C_(e.alternate, e, gy);
		e.memoizedProps = e.pendingProps, t === null ? d4(e) : Y = t;
	}
	function l4(e) {
		var t = e, n = t.alternate;
		switch (t.tag) {
			case 15:
			case 0:
				t = a_(n, t, t.pendingProps, t.type, void 0, X);
				break;
			case 11:
				t = a_(n, t, t.pendingProps, t.type.render, t.ref, X);
				break;
			case 5:
				vp(t);
				var r = t;
				r === wl && (R ? (iu(r), r.tag === 5 && r.stateNode != null && (Tl = r.stateNode)) : (iu(r), R = !0));
			default: a1(n, t), t = Y = nl(t, gy), t = C_(n, t, gy);
		}
		e.memoizedProps = e.pendingProps, t === null ? d4(e) : Y = t;
	}
	function u4(e, t, n, r) {
		du = uu = null, vp(t), yd = null, bd = 0;
		var i = t.return;
		try {
			if (_g(e, i, t, n, X)) {
				_y = 1, fg(e, ll(n, e.current)), Y = null;
				return;
			}
		} catch (t) {
			if (i !== null) throw Y = i, t;
			_y = 1, fg(e, ll(n, e.current)), Y = null;
			return;
		}
		t.flags & 32768 ? (R || r === 1 ? e = !0 : my || X & 536870912 ? e = !1 : (py = e = !0, (r === 2 || r === 9 || r === 3 || r === 6) && (r = vf.current) !== null && r.tag === 13 && (r.flags |= 16384)), f4(t, e)) : d4(t);
	}
	function d4(e) {
		var t = e;
		do {
			if (t.flags & 32768) {
				f4(t, py);
				return;
			}
			e = t.return;
			var n = r1(t.alternate, t, gy);
			if (n !== null) {
				Y = n;
				return;
			}
			if ((t = t.sibling) !== null) {
				Y = t;
				return;
			}
			Y = t = e;
		} while (t !== null);
		_y === 0 && (_y = 5);
	}
	function f4(e, t) {
		do {
			var n = i1(e.alternate, e);
			if (n !== null) {
				n.flags &= 32767, Y = n;
				return;
			}
			if ((n = e.return) !== null && (n.flags |= 32768, n.subtreeFlags = 0, n.deletions = null), !t && (e = e.sibling) !== null) {
				Y = e;
				return;
			}
			Y = e = n;
		} while (e !== null);
		_y = 6, Y = null;
	}
	function p4(e, t, n, r, a, o, s, c, l, u, d, f) {
		e.cancelPendingCommit = null;
		do
			b4();
		while (i2 !== 0);
		if (J & 6) throw Error(i(327));
		if (t !== null) {
			if (t === e.current) throw Error(i(177));
			e === dy && (Y = dy = null, X = 0), o2 = t, a2 = e, s2 = n, l2 = a, u2 = r, function(e, t, n, r, i, a, o) {
				var s = t.lanes | t.childLanes;
				if (c2 = s, s |= _c, function(e, t, n, r, i, a) {
					var o = e.pendingLanes;
					e.pendingLanes = n, e.suspendedLanes = 0, e.pingedLanes = 0, e.warmLanes = 0, e.expiredLanes &= n, e.entangledLanes &= n, e.errorRecoveryDisabledLanes &= n, e.shellSuspendCounter = 0;
					var s = e.entanglements, c = e.expirationTimes, l = e.hiddenUpdates;
					for (n = o & ~n; 0 < n;) {
						var u = 31 - en(n), d = 1 << u;
						s[u] = 0, c[u] = -1;
						var f = l[u];
						if (f !== null) for (l[u] = null, u = 0; u < f.length; u++) {
							var p = f[u];
							p !== null && (p.lane &= -536870913);
						}
						n &= ~d;
					}
					r !== 0 && hn(e, r, 0), a !== 0 && i === 0 && e.tag !== 0 && (e.suspendedLanes |= a & ~(o & ~t));
				}(e, n, s, r, i, a), f2 = null, (n & 335544064) === n ? (p2 = function(e) {
					var t = e.transitionTypes;
					return e.transitionTypes = null, t;
				}(e), r = 10262) : (p2 = null, r = 10256), (t.subtreeFlags & r) !== 0 || (t.flags & r) !== 0 ? (e.callbackNode = null, e.callbackPriority = 0, function(e, t) {
					return mt(e, t);
				}(xt, function() {
					return x4(), null;
				})) : (e.callbackNode = null, e.callbackPriority = 0), w1 = !1, r = !!(t.flags & 13878), t.subtreeFlags & 13878 || r) {
					r = w.T, w.T = null, i = T.p, T.p = 2, a = J, J |= 4;
					try {
						T0(e, t, n);
					} finally {
						J = a, T.p = i, w.T = r;
					}
				}
				i2 = 1, w1 ? d2 = function(e, t, n, r, i, a, o, s, c) {
					var l = t.nodeType === 9 ? t : t.ownerDocument;
					try {
						var u = l.startViewTransition({
							update: function() {
								var t = l.defaultView, n = t.navigation && t.navigation.transition, o = l.fonts.status;
								r();
								var s = [];
								if (o === "loaded" && (cb(l), l.fonts.status === "loading" && s.push(l.fonts.ready)), o = s.length, e !== null) for (var c = e.suspenseyImages, u = 0, d = 0; d < c.length; d++) {
									var f = c[d];
									if (!f.complete) {
										var p = f.getBoundingClientRect();
										if (0 < p.bottom && 0 < p.right && p.top < t.innerHeight && p.left < t.innerWidth) {
											if ((u += px(f)) > gx) {
												s.length = o;
												break;
											}
											f = new Promise(lb.bind(f)), s.push(f);
										}
									}
								}
								if (0 < s.length) return t = Promise.race([Promise.all(s), new Promise(function(e) {
									return setTimeout(e, 500);
								})]).then(i, i), (n ? Promise.allSettled([n.finished, t]) : t).then(a, a);
								if (i(), n) return n.finished.then(a, a);
								a();
							},
							types: n
						});
						l.__reactViewTransition = u;
						var d = [];
						return u.ready.then(function() {
							for (var e = l.documentElement.getAnimations({ subtree: !0 }), t = 0; t < e.length; t++) {
								var n = e[t], r = n.effect, i = r.pseudoElement;
								if (i != null && i.startsWith("::view-transition")) {
									d.push(n), n = r.getKeyframes();
									for (var a = i = void 0, s = !0, c = 0; c < n.length; c++) {
										var u = n[c], f = u.width;
										if (i === void 0) i = f;
										else if (i !== f) {
											s = !1;
											break;
										}
										if (f = u.height, a === void 0) a = f;
										else if (a !== f) {
											s = !1;
											break;
										}
										delete u.width, delete u.height, u.transform === "none" && delete u.transform;
									}
									s && i !== void 0 && a !== void 0 && (r.setKeyframes(n), (s = getComputedStyle(r.target, r.pseudoElement)).width !== i || s.height !== a) && (s = n[0], s.width = i, s.height = a, s = n[n.length - 1], s.width = i, s.height = a, r.setKeyframes(n));
								}
							}
							o();
						}, function(e) {
							l.__reactViewTransition === u && (l.__reactViewTransition = null);
							try {
								if (typeof e == "object" && e) switch (e.name) {
									case "InvalidStateError": (e.message === "View transition was skipped because document visibility state is hidden." || e.message === "Skipping view transition because document visibility state has become hidden." || e.message === "Skipping view transition because viewport size changed." || e.message === "Transition was aborted because of invalid state") && (e = null);
								}
								e !== null && c(e);
							} finally {
								r(), i(), o();
							}
						}), u.finished.finally(function() {
							for (var e = 0; e < d.length; e++) d[e].cancel();
							l.__reactViewTransition === u && (l.__reactViewTransition = null), s();
						}), u;
					} catch {
						return r(), i(), o(), null;
					}
				}(o, e.containerInfo, p2, g4, _4, h4, v4, x4, m4, null, null) : (g4(), _4(), v4());
			}(e, t, n, s, c, l, f);
		}
	}
	function m4(e) {
		i2 !== 0 && (0, a2.onRecoverableError)(e, { componentStack: null });
	}
	function h4() {
		i2 === 3 && (i2 = 0, vv(o2, a2), i2 = 4);
	}
	function g4() {
		if (i2 === 1) {
			i2 = 0;
			var e = a2, t = o2, n = s2, r = !!(t.flags & 13878);
			if (t.subtreeFlags & 13878 || r) {
				r = w.T, w.T = null;
				var i = T.p;
				T.p = 2;
				var a = J;
				J |= 4;
				try {
					S0 = C0 = !1, mv(t, e, n), n = m6;
					var o = hs(e.containerInfo), s = n.focusedElem, c = n.selectionRange;
					if (o !== s && s && s.ownerDocument && ms(s.ownerDocument.documentElement, s)) {
						if (c !== null && L(s)) {
							var l = c.start, u = c.end;
							if (u === void 0 && (u = l), "selectionStart" in s) s.selectionStart = l, s.selectionEnd = Math.min(u, s.value.length);
							else {
								var d = s.ownerDocument || document, f = d && d.defaultView || window;
								if (f.getSelection) {
									var p = f.getSelection(), m = s.textContent.length, h = Math.min(c.start, m), g = c.end === void 0 ? h : Math.min(c.end, m);
									!p.extend && h > g && (o = g, g = h, h = o);
									var _ = ps(s, h), v = ps(s, g);
									if (_ && v && (p.rangeCount !== 1 || p.anchorNode !== _.node || p.anchorOffset !== _.offset || p.focusNode !== v.node || p.focusOffset !== v.offset)) {
										var y = d.createRange();
										y.setStart(_.node, _.offset), p.removeAllRanges(), h > g ? (p.addRange(y), p.extend(v.node, v.offset)) : (y.setEnd(v.node, v.offset), p.addRange(y));
									}
								}
							}
						}
						for (d = [], p = s; p = p.parentNode;) p.nodeType === 1 && d.push({
							element: p,
							left: p.scrollLeft,
							top: p.scrollTop
						});
						for (typeof s.focus == "function" && s.focus(), s = 0; s < d.length; s++) {
							var b = d[s];
							b.element.scrollLeft = b.left, b.element.scrollTop = b.top;
						}
					}
					r5 = !!p6, m6 = p6 = null;
				} finally {
					J = a, T.p = i, w.T = r;
				}
			}
			e.current = t, i2 = 2;
		}
	}
	function _4() {
		if (i2 === 2) {
			i2 = 0;
			var e = a2, t = o2, n = !!(t.flags & 8772);
			if (t.subtreeFlags & 8772 || n) {
				n = w.T, w.T = null;
				var r = T.p;
				T.p = 2;
				var i = J;
				J |= 4;
				try {
					ev(e, t.alternate, t);
				} finally {
					J = i, T.p = r, w.T = n;
				}
			}
			i2 = 3;
		}
	}
	function v4() {
		if (i2 === 4 || i2 === 3) {
			i2 = 0;
			var e = d2;
			d2 = null, gt();
			var t = a2, n = o2, r = s2, i = u2, a = (r & 335544064) === r ? 10262 : 10256;
			if ((n.subtreeFlags & a) !== 0 || (n.flags & a) !== 0 ? i2 = 5 : (i2 = 0, o2 = a2 = null, y4(t, t.pendingLanes)), (a = t.pendingLanes) === 0 && (r2 = null), yn(r), n = n.stateNode, P && typeof P.onCommitFiberRoot == "function") try {
				P.onCommitFiberRoot(N, n, void 0, (n.current.flags & 128) == 128);
			} catch {}
			if (i !== null) {
				n = w.T, a = T.p, T.p = 2, w.T = null;
				try {
					for (var o = t.onRecoverableError, s = 0; s < i.length; s++) {
						var c = i[s];
						o(c.value, { componentStack: c.stack });
					}
				} finally {
					w.T = n, T.p = a;
				}
			}
			if (i = f2, o = p2, p2 = null, i !== null && (f2 = null, o === null && (o = []), e !== null)) for (c = 0; c < i.length; c++) (n = (0, i[c])(o)) !== void 0 && e.finished.finally(n);
			s2 & 3 && b4(), c3(t), a = t.pendingLanes, r & 261930 && a & 42 ? t === h2 ? m2++ : (m2 = 0, h2 = t) : (m2 = 0, h2 = null), l3(0, !1);
		}
	}
	function y4(e, t) {
		(e.pooledCacheLanes &= t) === 0 && (t = e.pooledCache) != null && (e.pooledCache = null, Tu(t));
	}
	function b4() {
		return d2 !== null && (d2.skipTransition(), d2 = null), g4(), _4(), v4(), x4();
	}
	function x4() {
		if (i2 !== 5) return !1;
		var e = a2, t = c2;
		c2 = 0;
		var n = yn(s2), r = w.T, a = T.p;
		try {
			T.p = 32 > n ? 32 : n, w.T = null, n = l2, l2 = null;
			var o = a2, s = s2;
			if (i2 = 0, o2 = a2 = null, s2 = 0, J & 6) throw Error(i(331));
			var c = J;
			if (J |= 4, oy(o.current), Tv(o, o.current, s, n), J = c, l3(0, !1), P && typeof P.onPostCommitFiberRoot == "function") try {
				P.onPostCommitFiberRoot(N, o);
			} catch {}
			return !0;
		} finally {
			T.p = a, w.T = r, y4(e, t);
		}
	}
	function S4(e, t, n) {
		t = ll(n, t), t = mg(e.stateNode, t, 2), (e = af(e, t, 2)) !== null && (mn(e, 2), c3(e));
	}
	function C4(e, t, n) {
		if (e.tag === 3) S4(e, e, n);
		else for (; t !== null;) {
			if (t.tag === 3) {
				S4(t, e, n);
				break;
			}
			if (t.tag === 1) {
				var r = t.stateNode;
				if (typeof t.type.getDerivedStateFromError == "function" || typeof r.componentDidCatch == "function" && (r2 === null || !r2.has(r))) {
					e = ll(n, e), n = hg(2), (r = af(t, n, 2)) !== null && (gg(n, r, t, e), mn(r, 2), c3(r));
					break;
				}
			}
			t = t.return;
		}
	}
	function w4(e, t, n) {
		var r = e.pingCache;
		if (r === null) {
			r = e.pingCache = new uy();
			var i = /* @__PURE__ */ new Set();
			r.set(t, i);
		} else (i = r.get(t)) === void 0 && (i = /* @__PURE__ */ new Set(), r.set(t, i));
		i.has(n) || (hy = !0, i.add(n), e = T4.bind(null, e, t, n), t.then(e, e));
	}
	function T4(e, t, n) {
		var r = e.pingCache;
		r !== null && r.delete(t), e.pingedLanes |= e.suspendedLanes & n, e.warmLanes &= ~n, dy === e && (X & n) === n && (_y === 4 || _y === 3 && (X & 62914560) === X && 300 > _t() - Ey ? J & 2 ? by |= n : E2(e, 0) : by |= n, Sy === X && (Sy = 0)), c3(e);
	}
	function E4(e, t) {
		t === 0 && (t = fn()), (e = xc(e, t)) !== null && (mn(e, t), c3(e));
	}
	function e3(e) {
		var t = e.memoizedState, n = 0;
		t !== null && (n = t.retryLane), E4(e, n);
	}
	function t3(e, t) {
		var n = 0;
		switch (e.tag) {
			case 31:
			case 13:
				var r = e.stateNode, a = e.memoizedState;
				a !== null && (n = a.retryLane);
				break;
			case 19:
				r = e.stateNode;
				break;
			case 22:
				r = e.stateNode._retryCache;
				break;
			default: throw Error(i(314));
		}
		r !== null && r.delete(t), E4(e, n);
	}
	var n3 = null, r3 = null, i3 = !1, a3 = !1, o3 = !1, s3 = 0;
	function c3(e) {
		e !== r3 && e.next === null && (r3 === null ? n3 = r3 = e : r3 = r3.next = e), a3 = !0, i3 || (i3 = !0, T6(function() {
			J & 6 ? mt(yt, u3) : d3();
		}));
	}
	function l3(e, t) {
		if (!o3 && a3) {
			o3 = !0;
			do
				for (var n = !1, r = n3; r !== null;) {
					if (!t) {
						if (e !== 0) {
							var i = r.pendingLanes;
							if (i === 0) var a = 0;
							else {
								var o = r.suspendedLanes, s = r.pingedLanes;
								a = (1 << 31 - en(42 | e) + 1) - 1, a &= i & ~(o & ~s), a = a & 0xc000095 ? a & 0xc000095 | 1 : a ? a | 2 : 0;
							}
							a !== 0 && (n = !0, m3(r, a));
						} else a = X, !((a = cn(r, r === dy ? a : 0, r.cancelPendingCommit !== null || r.timeoutHandle !== -1)) & 3) || ln(r, a) || (n = !0, m3(r, a));
					}
					r = r.next;
				}
			while (n);
			o3 = !1;
		}
	}
	function u3() {
		d3();
	}
	function d3() {
		a3 = i3 = !1;
		var e = 0;
		s3 !== 0 && function() {
			var e = window.event;
			return e && e.type === "popstate" ? e !== b6 && (b6 = e, !0) : (b6 = null, !1);
		}() && (e = s3);
		for (var t = _t(), n = null, r = n3; r !== null;) {
			var i = r.next, a = f3(r, t);
			a === 0 ? (r.next = null, n === null ? n3 = i : n.next = i, i === null && (r3 = n)) : (n = r, (e !== 0 || a & 3) && (a3 = !0)), r = i;
		}
		i2 !== 0 && i2 !== 5 || l3(e, !1), s3 !== 0 && (s3 = 0);
	}
	function f3(e, t) {
		for (var n = e.suspendedLanes, r = e.pingedLanes, i = e.expirationTimes, a = e.pendingLanes & -62914561; 0 < a;) {
			var o = 31 - en(a), s = 1 << o, c = i[o];
			c === -1 ? ((s & n) === 0 || (s & r) !== 0) && (i[o] = dn(s, t)) : c <= t && (e.expiredLanes |= s), a &= ~s;
		}
		if (t = dy, n = X, n = cn(e, e === t ? n : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1), r = e.callbackNode, n === 0 || e === t && (Z === 2 || Z === 9) || e.cancelPendingCommit !== null) return r !== null && r !== null && ht(r), e.callbackNode = null, e.callbackPriority = 0;
		if (!(n & 3) || ln(e, n)) {
			if ((t = n & -n) === e.callbackPriority) return t;
			switch (r !== null && ht(r), yn(n)) {
				case 2:
				case 8:
					n = bt;
					break;
				case 32:
					n = xt;
					break;
				case 268435456:
					n = Ct;
					break;
				default: n = xt;
			}
			return r = p3.bind(null, e), n = mt(n, r), e.callbackPriority = t, e.callbackNode = n, t;
		}
		return r !== null && r !== null && ht(r), e.callbackPriority = 2, e.callbackNode = null, 2;
	}
	function p3(e, t) {
		if (i2 !== 0 && i2 !== 5) return e.callbackNode = null, e.callbackPriority = 0, null;
		var n = e.callbackNode;
		if (b4() && e.callbackNode !== n) return null;
		var r = X;
		return (r = cn(e, e === dy ? r : 0, e.cancelPendingCommit !== null || e.timeoutHandle !== -1)) === 0 ? null : (b2(e, r, t), f3(e, _t()), e.callbackNode != null && e.callbackNode === n ? p3.bind(null, e) : null);
	}
	function m3(e, t) {
		if (b4()) return null;
		b2(e, t, !0);
	}
	function h3() {
		if (s3 === 0) {
			var e = nd;
			e === 0 && (e = rn, !((rn <<= 1) & 261888) && (rn = 256)), s3 = e;
		}
		return s3;
	}
	function g3(e) {
		return e == null || typeof e == "symbol" || typeof e == "boolean" ? null : typeof e == "function" ? e : mi(e);
	}
	for (var _3 = 0; _3 < cc.length; _3++) {
		var v3 = cc[_3];
		lc(v3.toLowerCase(), "on" + (v3[0].toUpperCase() + v3.slice(1)));
	}
	lc(ec, "onAnimationEnd"), lc(tc, "onAnimationIteration"), lc(nc, "onAnimationStart"), lc("dblclick", "onDoubleClick"), lc("focusin", "onFocus"), lc("focusout", "onBlur"), lc(rc, "onTransitionRun"), lc(ic, "onTransitionStart"), lc(ac, "onTransitionCancel"), lc(oc, "onTransitionEnd"), hr("onMouseEnter", ["mouseout", "mouseover"]), hr("onMouseLeave", ["mouseout", "mouseover"]), hr("onPointerEnter", ["pointerout", "pointerover"]), hr("onPointerLeave", ["pointerout", "pointerover"]), mr("onChange", "change click focusin focusout input keydown keyup selectionchange".split(" ")), mr("onSelect", "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")), mr("onBeforeInput", [
		"compositionend",
		"keypress",
		"textInput",
		"paste"
	]), mr("onCompositionEnd", "compositionend focusout keydown keypress keyup mousedown".split(" ")), mr("onCompositionStart", "compositionstart focusout keydown keypress keyup mousedown".split(" ")), mr("onCompositionUpdate", "compositionupdate focusout keydown keypress keyup mousedown".split(" "));
	var y3 = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "), b3 = new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(y3));
	function x3(e, t) {
		t = !!(t & 4);
		for (var n = 0; n < e.length; n++) {
			var r = e[n], i = r.event;
			r = r.listeners;
			e: {
				var a = void 0;
				if (t) for (var o = r.length - 1; 0 <= o; o--) {
					var s = r[o], c = s.instance, l = s.currentTarget;
					if (s = s.listener, c !== a && i.isPropagationStopped()) break e;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						mc(e);
					}
					i.currentTarget = null, a = c;
				}
				else for (o = 0; o < r.length; o++) {
					if (s = r[o], c = s.instance, l = s.currentTarget, s = s.listener, c !== a && i.isPropagationStopped()) break e;
					a = s, i.currentTarget = l;
					try {
						a(i);
					} catch (e) {
						mc(e);
					}
					i.currentTarget = null, a = c;
				}
			}
		}
	}
	function Q(e, t) {
		var n = t[En];
		n === void 0 && (n = t[En] = /* @__PURE__ */ new Set());
		var r = e + "__bubble";
		n.has(r) || (T3(t, e, 2, !1), n.add(r));
	}
	function S3(e, t, n) {
		var r = 0;
		t && (r |= 4), T3(n, e, r, t);
	}
	var C3 = "_reactListening" + Math.random().toString(36).slice(2);
	function w3(e) {
		if (!e[C3]) {
			e[C3] = !0, fr.forEach(function(t) {
				t !== "selectionchange" && (b3.has(t) || S3(t, !1, e), S3(t, !0, e));
			});
			var t = e.nodeType === 9 ? e : e.ownerDocument;
			t === null || t[C3] || (t[C3] = !0, S3("selectionchange", !1, t));
		}
	}
	function T3(e, t, n, r) {
		switch (u5(t)) {
			case 2:
				var i = i5;
				break;
			case 8:
				i = a5;
				break;
			default: i = o5;
		}
		n = i.bind(null, t, n, e), i = void 0, !Ti || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (i = !0), r ? i === void 0 ? e.addEventListener(t, n, !0) : e.addEventListener(t, n, {
			capture: !0,
			passive: i
		}) : i === void 0 ? e.addEventListener(t, n, !1) : e.addEventListener(t, n, { passive: i });
	}
	function E3(e, t, n, r, i) {
		var o = r;
		if (!(t & 1) && !(t & 2) && r !== null) e: for (;;) {
			if (r === null) return;
			var s = r.tag;
			if (s === 3 || s === 4) {
				var c = r.stateNode.containerInfo;
				if (c === i) break;
				if (s === 4) for (s = r.return; s !== null;) {
					var l = s.tag;
					if ((l === 3 || l === 4) && s.stateNode.containerInfo === i) return;
					s = s.return;
				}
				for (; c !== null;) {
					if ((s = or(c)) === null) return;
					if ((l = s.tag) === 5 || l === 6 || l === 26 || l === 27) {
						r = o = s;
						continue e;
					}
					c = c.parentNode;
				}
			}
			r = r.return;
		}
		Si(function() {
			var r = o, i = _i(n), s = [];
			e: {
				var c = sc.get(e);
				if (c !== void 0) {
					var l = la, u = e;
					switch (e) {
						case "keypress": if (ia(n) === 0) break e;
						case "keydown":
						case "keyup":
							l = eo;
							break;
						case "focusin":
							u = "focus", l = va;
							break;
						case "focusout":
							u = "blur", l = va;
							break;
						case "beforeblur":
						case "afterblur":
							l = va;
							break;
						case "click": if (n.button === 2) break e;
						case "auxclick":
						case "dblclick":
						case "mousedown":
						case "mousemove":
						case "mouseup":
						case "mouseout":
						case "mouseover":
						case "contextmenu":
							l = ga;
							break;
						case "drag":
						case "dragend":
						case "dragenter":
						case "dragexit":
						case "dragleave":
						case "dragover":
						case "dragstart":
						case "drop":
							l = _a;
							break;
						case "touchcancel":
						case "touchend":
						case "touchmove":
						case "touchstart":
							l = ro;
							break;
						case ec:
						case tc:
						case nc:
							l = ya;
							break;
						case oc:
							l = io;
							break;
						case "scroll":
						case "scrollend":
							l = da;
							break;
						case "wheel":
							l = ao;
							break;
						case "copy":
						case "cut":
						case "paste":
							l = ba;
							break;
						case "gotpointercapture":
						case "lostpointercapture":
						case "pointercancel":
						case "pointerdown":
						case "pointermove":
						case "pointerout":
						case "pointerover":
						case "pointerup":
							l = to;
							break;
						case "submit":
							l = no;
							break;
						case "toggle":
						case "beforetoggle": l = oo;
					}
					var d = !!(t & 4), f = !d && (e === "scroll" || e === "scrollend"), p = d ? c === null ? null : c + "Capture" : c;
					d = [];
					for (var m = r, h; m !== null;) {
						var g = m;
						if (h = g.stateNode, (g = g.tag) !== 5 && g !== 26 && g !== 27 || h === null || p === null || (g = Ci(m, p)) != null && d.push(e6(m, g, h)), f) break;
						m = m.return;
					}
					0 < d.length && (c = new l(c, u, null, n, i), s.push({
						event: c,
						listeners: d
					}));
				}
			}
			if (!(t & 7)) {
				e: {
					if (l = e === "mouseover" || e === "pointerover", c = e === "mouseout" || e === "pointerout", l && n !== gi && (u = n.relatedTarget || n.fromElement) && (or(u) || u[Tn])) break e;
					(c || l) && (u = i.window === i ? i : (l = i.ownerDocument) ? l.defaultView || l.parentWindow : window, c ? (l = n.relatedTarget || n.toElement, c = r, (l = l ? or(l) : null) !== null && (f = a(l), d = l.tag, l !== f || d !== 5 && d !== 27 && d !== 6) && (l = null)) : (c = null, l = r), c !== l && (d = ga, g = "onMouseLeave", p = "onMouseEnter", m = "mouse", (e === "pointerout" || e === "pointerover") && (d = to, g = "onPointerLeave", p = "onPointerEnter", m = "pointer"), f = c == null ? u : cr(c), h = l == null ? u : cr(l), u = new d(g, m + "leave", c, n, i), u.target = f, u.relatedTarget = h, g = null, or(i) === r && (d = new d(p, m + "enter", l, n, i), d.target = h, d.relatedTarget = f, g = d), f = g, d = c && l ? x(c, l, n6) : null, c !== null && r6(s, u, c, d, !1), l !== null && f !== null && r6(s, f, l, d, !0)));
				}
				e: {
					if (c = r ? cr(r) : window, (l = c.nodeName && c.nodeName.toLowerCase()) === "select" || l === "input" && c.type === "file") var _ = To;
					else if (yo(c)) {
						if (Eo) _ = cs;
						else {
							_ = os;
							var v = as;
						}
					} else !(l = c.nodeName) || l.toLowerCase() !== "input" || c.type !== "checkbox" && c.type !== "radio" ? r && di(r.elementType) && (_ = To) : _ = ss;
					if (_ &&= _(e, r)) {
						bo(s, _, n, i);
						break e;
					}
					v && v(e, c, r);
				}
				switch (v = r ? cr(r) : window, e) {
					case "focusin":
						(yo(v) || v.contentEditable === "true") && (_s = v, vs = r, ys = null);
						break;
					case "focusout":
						ys = vs = _s = null;
						break;
					case "mousedown":
						bs = !0;
						break;
					case "contextmenu":
					case "mouseup":
					case "dragend":
						bs = !1, xs(s, n, i);
						break;
					case "selectionchange": if (gs) break;
					case "keydown":
					case "keyup": xs(s, n, i);
				}
				var y;
				if (co) e: {
					switch (e) {
						case "compositionstart":
							var b = "onCompositionStart";
							break e;
						case "compositionend":
							b = "onCompositionEnd";
							break e;
						case "compositionupdate":
							b = "onCompositionUpdate";
							break e;
					}
					b = void 0;
				}
				else _o ? ho(e, n) && (b = "onCompositionEnd") : e === "keydown" && n.keyCode === 229 && (b = "onCompositionStart");
				b && (fo && n.locale !== "ko" && (_o || b !== "onCompositionStart" ? b === "onCompositionEnd" && _o && (y = ra()) : (ea = i, ta = "value" in ea ? ea.value : ea.textContent, _o = !0)), v = t6(r, b), 0 < v.length && (b = new xa(b, e, null, n, i), s.push({
					event: b,
					listeners: v
				}), (y || (y = go(n)) !== null) && (b.data = y))), (y = uo ? function(e, t) {
					switch (e) {
						case "compositionend": return go(t);
						case "keypress": return t.which === 32 ? (mo = !0, po) : null;
						case "textInput": return (e = t.data) === po && mo ? null : e;
						default: return null;
					}
				}(e, n) : function(e, t) {
					if (_o) return e === "compositionend" || !co && ho(e, t) ? (e = ra(), na = ta = ea = null, _o = !1, e) : null;
					switch (e) {
						case "paste": return null;
						case "keypress":
							if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
								if (t.char && 1 < t.char.length) return t.char;
								if (t.which) return String.fromCharCode(t.which);
							}
							return null;
						case "compositionend": return fo && t.locale !== "ko" ? null : t.data;
						default: return null;
					}
				}(e, n)) && (b = t6(r, "onBeforeInput"), 0 < b.length && (v = new xa("onBeforeInput", "beforeinput", null, n, i), s.push({
					event: v,
					listeners: b
				}), v.data = y)), function(e, t, n, r, i) {
					if (t === "submit" && n && n.stateNode === i) {
						var a = g3((i[wn] || null).action), o = r.submitter;
						o && (t = (t = o[wn] || null) ? g3(t.formAction) : o.getAttribute("formAction")) !== null && (a = t, o = null);
						var s = new la("action", "action", null, r, i);
						e.push({
							event: s,
							listeners: [{
								instance: null,
								listener: function() {
									if (r.defaultPrevented) {
										if (s3 !== 0) {
											var e = new FormData(i, o);
											ph(n, {
												pending: !0,
												data: e,
												method: i.method,
												action: a
											}, null, e);
										}
									} else typeof a == "function" && (s.preventDefault(), e = new FormData(i, o), ph(n, {
										pending: !0,
										data: e,
										method: i.method,
										action: a
									}, a, e));
								},
								currentTarget: i
							}]
						});
					}
				}(s, e, r, n, i);
			}
			x3(s, t);
		});
	}
	function e6(e, t, n) {
		return {
			instance: e,
			listener: t,
			currentTarget: n
		};
	}
	function t6(e, t) {
		for (var n = t + "Capture", r = []; e !== null;) {
			var i = e, a = i.stateNode;
			if ((i = i.tag) !== 5 && i !== 26 && i !== 27 || a === null || ((i = Ci(e, n)) != null && r.unshift(e6(e, i, a)), (i = Ci(e, t)) != null && r.push(e6(e, i, a))), e.tag === 3) return r;
			e = e.return;
		}
		return [];
	}
	function n6(e) {
		if (e === null) return null;
		do
			e = e.return;
		while (e && e.tag !== 5 && e.tag !== 27);
		return e || null;
	}
	function r6(e, t, n, r, i) {
		for (var a = t._reactName, o = []; n !== null && n !== r;) {
			var s = n, c = s.alternate, l = s.stateNode;
			if (s = s.tag, c !== null && c === r) break;
			s !== 5 && s !== 26 && s !== 27 || l === null || (c = l, i ? (l = Ci(n, a)) != null && o.unshift(e6(n, l, c)) : i || (l = Ci(n, a)) != null && o.push(e6(n, l, c))), n = n.return;
		}
		o.length !== 0 && e.push({
			event: t,
			listeners: o
		});
	}
	var i6 = /\r\n?/g, a6 = /\u0000|\uFFFD/g;
	function o6(e) {
		return (typeof e == "string" ? e : "" + e).replace(i6, "\n").replace(a6, "");
	}
	function s6(e, t) {
		return t = o6(t), o6(e) === t;
	}
	function $(e, t, n, r, a, o) {
		switch (n) {
			case "children":
				if (typeof r == "string") t === "body" || t === "textarea" && r === "" || si(e, r);
				else if (typeof r == "number" || typeof r == "bigint") t !== "body" && si(e, "" + r);
				else return;
				break;
			case "className":
				xr(e, "class", r);
				break;
			case "tabIndex":
				xr(e, "tabindex", r);
				break;
			case "dir":
			case "role":
			case "viewBox":
			case "width":
			case "height":
				xr(e, n, r);
				break;
			case "style":
				ui(e, r, o);
				return;
			case "data": if (t !== "object") {
				xr(e, "data", r);
				break;
			}
			case "src":
			case "href":
				if (r === "" && (t !== "a" || n !== "href") || r == null || typeof r == "function" || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = mi(r), e.setAttribute(n, r);
				break;
			case "action":
			case "formAction":
				if (typeof r == "function") {
					e.setAttribute(n, "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");
					break;
				}
				if (typeof o == "function" && (n === "formAction" ? (t !== "input" && $(e, t, "name", a.name, a, null), $(e, t, "formEncType", a.formEncType, a, null), $(e, t, "formMethod", a.formMethod, a, null), $(e, t, "formTarget", a.formTarget, a, null)) : ($(e, t, "encType", a.encType, a, null), $(e, t, "method", a.method, a, null), $(e, t, "target", a.target, a, null))), r == null || typeof r == "symbol" || typeof r == "boolean") {
					e.removeAttribute(n);
					break;
				}
				r = mi(r), e.setAttribute(n, r);
				break;
			case "onClick":
				r != null && (e.onclick = hi);
				return;
			case "onScroll":
				r != null && Q("scroll", e);
				return;
			case "onScrollEnd":
				r != null && Q("scrollend", e);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if ((n = r.__html) != null) {
						if (a.children != null) throw Error(i(60));
						o?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "multiple":
				e.multiple = r && typeof r != "function" && typeof r != "symbol";
				break;
			case "muted":
				e.muted = r && typeof r != "function" && typeof r != "symbol";
				break;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "defaultValue":
			case "defaultChecked":
			case "innerHTML":
			case "ref":
			case "autoFocus": break;
			case "xlinkHref":
				if (r == null || typeof r == "function" || typeof r == "boolean" || typeof r == "symbol") {
					e.removeAttribute("xlink:href");
					break;
				}
				n = mi(r), e.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", n);
				break;
			case "contentEditable":
			case "spellCheck":
			case "draggable":
			case "value":
			case "autoReverse":
			case "externalResourcesRequired":
			case "focusable":
			case "preserveAlpha":
				r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "inert":
			case "allowFullScreen":
			case "async":
			case "autoPlay":
			case "controls":
			case "credentialless":
			case "default":
			case "defer":
			case "disabled":
			case "disablePictureInPicture":
			case "disableRemotePlayback":
			case "formNoValidate":
			case "hidden":
			case "loop":
			case "noModule":
			case "noValidate":
			case "open":
			case "playsInline":
			case "readOnly":
			case "required":
			case "reversed":
			case "scoped":
			case "seamless":
			case "itemScope":
				r && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, "") : e.removeAttribute(n);
				break;
			case "capture":
			case "download":
				!0 === r ? e.setAttribute(n, "") : !1 !== r && r != null && typeof r != "function" && typeof r != "symbol" ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "cols":
			case "rows":
			case "size":
			case "span":
				r != null && typeof r != "function" && typeof r != "symbol" && !isNaN(r) && 1 <= r ? e.setAttribute(n, r) : e.removeAttribute(n);
				break;
			case "rowSpan":
			case "start":
				r == null || typeof r == "function" || typeof r == "symbol" || isNaN(r) ? e.removeAttribute(n) : e.setAttribute(n, r);
				break;
			case "popover":
				Q("beforetoggle", e), Q("toggle", e), br(e, "popover", r);
				break;
			case "xlinkActuate":
				Sr(e, "http://www.w3.org/1999/xlink", "xlink:actuate", r);
				break;
			case "xlinkArcrole":
				Sr(e, "http://www.w3.org/1999/xlink", "xlink:arcrole", r);
				break;
			case "xlinkRole":
				Sr(e, "http://www.w3.org/1999/xlink", "xlink:role", r);
				break;
			case "xlinkShow":
				Sr(e, "http://www.w3.org/1999/xlink", "xlink:show", r);
				break;
			case "xlinkTitle":
				Sr(e, "http://www.w3.org/1999/xlink", "xlink:title", r);
				break;
			case "xlinkType":
				Sr(e, "http://www.w3.org/1999/xlink", "xlink:type", r);
				break;
			case "xmlBase":
				Sr(e, "http://www.w3.org/XML/1998/namespace", "xml:base", r);
				break;
			case "xmlLang":
				Sr(e, "http://www.w3.org/XML/1998/namespace", "xml:lang", r);
				break;
			case "xmlSpace":
				Sr(e, "http://www.w3.org/XML/1998/namespace", "xml:space", r);
				break;
			case "is":
				br(e, "is", r);
				break;
			case "innerText":
			case "textContent": return;
			default: if (!(2 < n.length) || n[0] !== "o" && n[0] !== "O" || n[1] !== "n" && n[1] !== "N") n = fi.get(n) || n, br(e, n, r);
			else return;
		}
		F = !0;
	}
	function c6(e, t, n, r, a, o) {
		switch (n) {
			case "style":
				ui(e, r, o);
				return;
			case "dangerouslySetInnerHTML":
				if (r != null) {
					if (typeof r != "object" || !("__html" in r)) throw Error(i(61));
					if ((n = r.__html) != null) {
						if (a.children != null) throw Error(i(60));
						o?.__html !== n && (e.innerHTML = n);
					}
				}
				break;
			case "children":
				if (typeof r == "string") si(e, r);
				else if (typeof r == "number" || typeof r == "bigint") si(e, "" + r);
				else return;
				break;
			case "onScroll":
				r != null && Q("scroll", e);
				return;
			case "onScrollEnd":
				r != null && Q("scrollend", e);
				return;
			case "onClick":
				r != null && (e.onclick = hi);
				return;
			case "suppressContentEditableWarning":
			case "suppressHydrationWarning":
			case "innerHTML":
			case "ref":
			case "innerText":
			case "textContent": return;
			default:
				if (!pr.hasOwnProperty(n)) e: {
					if (n[0] === "o" && n[1] === "n" && (a = n.endsWith("Capture"), o = n.slice(2, a ? n.length - 7 : void 0), t = e[wn] || null, typeof (t = t == null ? null : t[n]) == "function" && e.removeEventListener(o, t, a), typeof r == "function")) {
						typeof t != "function" && t !== null && (n in e ? e[n] = null : e.hasAttribute(n) && e.removeAttribute(n)), e.addEventListener(o, r, a);
						break e;
					}
					F = !0, n in e ? e[n] = r : !0 === r ? e.setAttribute(n, "") : br(e, n, r);
				}
				return;
		}
		F = !0;
	}
	function l6(e, t, n) {
		switch (t) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "img":
				Q("error", e), Q("load", e);
				var r = !1, a = !1, o;
				for (o in n) if (n.hasOwnProperty(o)) {
					var s = n[o];
					if (s != null) switch (o) {
						case "src":
							r = !0;
							break;
						case "srcSet":
							a = !0;
							break;
						case "children":
						case "dangerouslySetInnerHTML": throw Error(i(137, t));
						default: $(e, t, o, s, n, null);
					}
				}
				a && $(e, t, "srcSet", n.srcSet, n, null), r && $(e, t, "src", n.src, n, null);
				return;
			case "input":
				Q("invalid", e);
				var c = o = s = a = null, l = null, u = null;
				for (r in n) if (n.hasOwnProperty(r)) {
					var d = n[r];
					if (d != null) switch (r) {
						case "name":
							a = d;
							break;
						case "type":
							s = d;
							break;
						case "checked":
							l = d;
							break;
						case "defaultChecked":
							u = d;
							break;
						case "value":
							o = d;
							break;
						case "defaultValue":
							c = d;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (d != null) throw Error(i(137, t));
							break;
						default: $(e, t, r, d, n, null);
					}
				}
				ri(e, o, c, l, u, s, a, !1);
				return;
			case "select":
				for (a in Q("invalid", e), r = s = o = null, n) if (n.hasOwnProperty(a) && (c = n[a]) != null) switch (a) {
					case "value":
						o = c;
						break;
					case "defaultValue":
						s = c;
						break;
					case "multiple": r = c;
					default: $(e, t, a, c, n, null);
				}
				t = o, n = s, e.multiple = !!r, t == null ? n != null && ai(e, !!r, n, !0) : ai(e, !!r, t, !1);
				return;
			case "textarea":
				for (s in Q("invalid", e), o = a = r = null, n) if (n.hasOwnProperty(s) && (c = n[s]) != null) switch (s) {
					case "value":
						r = c;
						break;
					case "defaultValue":
						a = c;
						break;
					case "children":
						o = c;
						break;
					case "dangerouslySetInnerHTML":
						if (c != null) throw Error(i(91));
						break;
					default: $(e, t, s, c, n, null);
				}
				I(e, r, a, o);
				return;
			case "option":
				for (l in n) n.hasOwnProperty(l) && (r = n[l]) != null && (l === "selected" ? e.selected = r && typeof r != "function" && typeof r != "symbol" : $(e, t, l, r, n, null));
				return;
			case "dialog":
				Q("beforetoggle", e), Q("toggle", e), Q("cancel", e), Q("close", e);
				break;
			case "iframe":
			case "object":
				Q("load", e);
				break;
			case "video":
			case "audio":
				for (r = 0; r < y3.length; r++) Q(y3[r], e);
				break;
			case "image":
				Q("error", e), Q("load", e);
				break;
			case "details":
				Q("toggle", e);
				break;
			case "embed":
			case "source":
			case "link": Q("error", e), Q("load", e);
			case "area":
			case "base":
			case "br":
			case "col":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "track":
			case "wbr":
			case "menuitem":
				for (u in n) if (n.hasOwnProperty(u) && (r = n[u]) != null) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML": throw Error(i(137, t));
					default: $(e, t, u, r, n, null);
				}
				return;
			default: if (di(t)) {
				for (d in n) n.hasOwnProperty(d) && (r = n[d]) !== void 0 && c6(e, t, d, r, n, void 0);
				return;
			}
		}
		for (c in n) n.hasOwnProperty(c) && (r = n[c]) != null && $(e, t, c, r, n, null);
	}
	var u6 = {};
	function d6(e, t, n, r) {
		switch (t) {
			case "div":
			case "span":
			case "svg":
			case "path":
			case "a":
			case "g":
			case "p":
			case "li": break;
			case "input":
				var a = null, o = null, s = null, c = null, l = null, u = null, d = null;
				for (m in n) {
					var f = n[m];
					if (n.hasOwnProperty(m) && f != null) switch (m) {
						case "checked":
						case "value": break;
						case "defaultValue": l = f;
						default: r.hasOwnProperty(m) || $(e, t, m, null, r, f);
					}
				}
				for (var p in r) {
					var m = r[p];
					if (f = n[p], r.hasOwnProperty(p) && (m != null || f != null)) switch (p) {
						case "type":
							m !== f && (F = !0), o = m;
							break;
						case "name":
							m !== f && (F = !0), a = m;
							break;
						case "checked":
							m !== f && (F = !0), u = m;
							break;
						case "defaultChecked":
							m !== f && (F = !0), d = m;
							break;
						case "value":
							m !== f && (F = !0), s = m;
							break;
						case "defaultValue":
							m !== f && (F = !0), c = m;
							break;
						case "children":
						case "dangerouslySetInnerHTML":
							if (m != null) throw Error(i(137, t));
							break;
						default: m !== f && $(e, t, p, m, r, f);
					}
				}
				ni(e, s, c, l, u, d, o, a);
				return;
			case "select":
				for (o in m = s = c = p = null, n) if (l = n[o], n.hasOwnProperty(o) && l != null) switch (o) {
					case "value": break;
					case "multiple": m = l;
					default: r.hasOwnProperty(o) || $(e, t, o, null, r, l);
				}
				for (a in r) if (o = r[a], l = n[a], r.hasOwnProperty(a) && (o != null || l != null)) switch (a) {
					case "value":
						o !== l && (F = !0), p = o;
						break;
					case "defaultValue":
						o !== l && (F = !0), c = o;
						break;
					case "multiple": o !== l && (F = !0), s = o;
					default: o !== l && $(e, t, a, o, r, l);
				}
				t = c, n = s, r = m, p == null ? !!r != !!n && (t == null ? ai(e, !!n, n ? [] : "", !1) : ai(e, !!n, t, !0)) : ai(e, !!n, p, !1);
				return;
			case "textarea":
				for (c in m = p = null, n) if (a = n[c], n.hasOwnProperty(c) && a != null && !r.hasOwnProperty(c)) switch (c) {
					case "value":
					case "children": break;
					default: $(e, t, c, null, r, a);
				}
				for (s in r) if (a = r[s], o = n[s], r.hasOwnProperty(s) && (a != null || o != null)) switch (s) {
					case "value":
						a !== o && (F = !0), p = a;
						break;
					case "defaultValue":
						a !== o && (F = !0), m = a;
						break;
					case "children": break;
					case "dangerouslySetInnerHTML":
						if (a != null) throw Error(i(91));
						break;
					default: a !== o && $(e, t, s, a, r, o);
				}
				oi(e, p, m);
				return;
			case "option":
				for (var h in n) p = n[h], n.hasOwnProperty(h) && p != null && !r.hasOwnProperty(h) && (h === "selected" ? e.selected = !1 : $(e, t, h, null, r, p));
				for (l in r) p = r[l], m = n[l], r.hasOwnProperty(l) && p !== m && (p != null || m != null) && (l === "selected" ? (p !== m && (F = !0), e.selected = p && typeof p != "function" && typeof p != "symbol") : $(e, t, l, p, r, m));
				return;
			case "img":
			case "link":
			case "area":
			case "base":
			case "br":
			case "col":
			case "embed":
			case "hr":
			case "keygen":
			case "meta":
			case "param":
			case "source":
			case "track":
			case "wbr":
			case "menuitem":
				for (var g in n) p = n[g], n.hasOwnProperty(g) && p != null && !r.hasOwnProperty(g) && $(e, t, g, null, r, p);
				for (u in r) if (p = r[u], m = n[u], r.hasOwnProperty(u) && p !== m && (p != null || m != null)) switch (u) {
					case "children":
					case "dangerouslySetInnerHTML":
						if (p != null) throw Error(i(137, t));
						break;
					default: $(e, t, u, p, r, m);
				}
				return;
			default: if (di(t)) {
				for (var _ in n) p = n[_], n.hasOwnProperty(_) && p !== void 0 && !r.hasOwnProperty(_) && c6(e, t, _, void 0, r, p);
				for (d in r) p = r[d], m = n[d], !r.hasOwnProperty(d) || p === m || p === void 0 && m === void 0 || c6(e, t, d, p, r, m);
				return;
			}
		}
		for (var v in n) p = n[v], n.hasOwnProperty(v) && p != null && !r.hasOwnProperty(v) && $(e, t, v, null, r, p);
		for (f in r) p = r[f], m = n[f], !r.hasOwnProperty(f) || p === m || p == null && m == null || $(e, t, f, p, r, m);
	}
	function f6(e) {
		switch (e) {
			case "css":
			case "script":
			case "font":
			case "img":
			case "image":
			case "input":
			case "link": return !0;
			default: return !1;
		}
	}
	var p6 = null, m6 = null;
	function h6(e) {
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	function g6(e) {
		switch (e) {
			case "http://www.w3.org/2000/svg": return 1;
			case "http://www.w3.org/1998/Math/MathML": return 2;
			default: return 0;
		}
	}
	function _6(e, t) {
		if (e === 0) switch (t) {
			case "svg": return 1;
			case "math": return 2;
			default: return 0;
		}
		return e === 1 && t === "foreignObject" ? 0 : e;
	}
	function v6(e, t, n, r) {
		return n = h6(n).createElement(e), n[Cn] = r, n[wn] = t, l6(n, e, t), ur(n), n;
	}
	function y6(e, t) {
		return e === "textarea" || e === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
	}
	var b6 = null, x6 = typeof setTimeout == "function" ? setTimeout : void 0, S6 = typeof clearTimeout == "function" ? clearTimeout : void 0, C6 = typeof Promise == "function" ? Promise : void 0, w6 = typeof requestAnimationFrame == "function" ? requestAnimationFrame : x6, T6 = typeof queueMicrotask == "function" ? queueMicrotask : C6 === void 0 ? x6 : function(e) {
		return C6.resolve(null).then(e).catch(E6);
	};
	function E6(e) {
		setTimeout(function() {
			throw e;
		});
	}
	function eb(e) {
		return e === "head";
	}
	function tb(e, t) {
		var n = t, r = 0;
		do {
			var i = n.nextSibling;
			if (e.removeChild(n), i && i.nodeType === 8) {
				if ((n = i.data) === "/$" || n === "/&") {
					if (r === 0) {
						e.removeChild(i), t7(t);
						return;
					}
					r--;
				} else if (n === "$" || n === "$?" || n === "$~" || n === "$!" || n === "&") r++;
				else if (n === "html") _8(e.ownerDocument.documentElement);
				else if (n === "head") {
					n = e.ownerDocument.head, _8(n);
					for (var a = n.firstChild; a;) {
						var o = a.nextSibling, s = a.nodeName;
						a[rr] || s === "SCRIPT" || s === "STYLE" || s === "LINK" && a.rel.toLowerCase() === "stylesheet" || n.removeChild(a), a = o;
					}
				} else n === "body" && _8(e.ownerDocument.body);
			}
			n = i;
		} while (n);
		t7(t);
	}
	function nb(e, t) {
		var n = e;
		e = 0;
		do {
			var r = n.nextSibling;
			if (n.nodeType === 1 ? t ? (n._stashedDisplay = n.style.display, n.style.display = "none") : (n.style.display = n._stashedDisplay || "", n.getAttribute("style") === "" && n.removeAttribute("style")) : n.nodeType === 3 && (t ? (n._stashedText = n.nodeValue, n.nodeValue = "") : n.nodeValue = n._stashedText || ""), r && r.nodeType === 8) {
				if ((n = r.data) === "/$") {
					if (e === 0) break;
					e--;
				} else n !== "$" && n !== "$?" && n !== "$~" && n !== "$!" || e++;
			}
			n = r;
		} while (n);
	}
	function rb(e, t, n) {
		if (t = CSS.escape(t) === t ? t : "r-" + btoa(t).replace(/=/g, ""), e.style.viewTransitionName = t, n != null && (e.style.viewTransitionClass = n), (n = getComputedStyle(e)).display === "inline") {
			if ((t = e.getClientRects()).length === 1) var r = 1;
			else for (var i = r = 0; i < t.length; i++) {
				var a = t[i];
				0 < a.width && 0 < a.height && r++;
			}
			r === 1 && (e = e.style, e.display = t.length === 1 ? "inline-block" : "block", e.marginTop = "-" + n.paddingTop, e.marginBottom = "-" + n.paddingBottom);
		}
	}
	function ib(e, t) {
		e = e.style, t = t.style;
		var n = t == null ? null : t.hasOwnProperty("viewTransitionName") ? t.viewTransitionName : t.hasOwnProperty("view-transition-name") ? t["view-transition-name"] : null;
		e.viewTransitionName = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), n = t == null ? null : t.hasOwnProperty("viewTransitionClass") ? t.viewTransitionClass : t.hasOwnProperty("view-transition-class") ? t["view-transition-class"] : null, e.viewTransitionClass = n == null || typeof n == "boolean" ? "" : ("" + n).trim(), e.display === "inline-block" && (t == null ? e.display = e.margin = "" : (n = t.display, e.display = n == null || typeof n == "boolean" ? "" : n, (n = t.margin) == null ? (n = t.hasOwnProperty("marginTop") ? t.marginTop : t["margin-top"], e.marginTop = n == null || typeof n == "boolean" ? "" : n, t = t.hasOwnProperty("marginBottom") ? t.marginBottom : t["margin-bottom"], e.marginBottom = t == null || typeof t == "boolean" ? "" : t) : e.margin = n));
	}
	function ab(e, t, n) {
		return n = n.ownerDocument.defaultView, {
			rect: e,
			abs: t.position === "absolute" || t.position === "fixed",
			clip: t.clipPath !== "none" || t.overflow !== "visible" || t.filter !== "none" || t.mask !== "none" || t.mask !== "none" || t.borderRadius !== "0px",
			view: 0 <= e.bottom && 0 <= e.right && e.top <= n.innerHeight && e.left <= n.innerWidth
		};
	}
	function ob(e) {
		return ab(e.getBoundingClientRect(), getComputedStyle(e), e);
	}
	function sb(e) {
		var t = e.getBoundingClientRect();
		t = new DOMRect(t.x + 2e4, t.y + 2e4, t.width, t.height);
		var n = getComputedStyle(e);
		return ab(t, n, e);
	}
	function cb(e) {
		return e.documentElement.clientHeight;
	}
	function lb(e) {
		this.addEventListener("load", e), this.addEventListener("error", e);
	}
	function ub(e, t) {
		this._scope = document.documentElement, this._selector = "::view-transition-" + e + "(" + t + ")";
	}
	function db(e) {
		return {
			name: e,
			group: new ub("group", e),
			imagePair: new ub("image-pair", e),
			old: new ub("old", e),
			new: new ub("new", e)
		};
	}
	function fb(e) {
		this._fragmentFiber = e, this._observers = this._eventListeners = null;
	}
	function pb(e, t, n, r) {
		return v(e).addEventListener(t, n, r), !1;
	}
	function mb(e, t, n, r) {
		return v(e).removeEventListener(t, n, r), !1;
	}
	function hb(e) {
		return e != null && typeof e != "boolean" && (!0 === e.once || e.signal instanceof AbortSignal) ? {
			capture: e.capture,
			passive: e.passive
		} : e;
	}
	function gb(e) {
		return e == null ? "c=0" : typeof e == "boolean" ? "c=" + (e ? "1" : "0") : "c=" + (e.capture ? "1" : "0");
	}
	function _b(e, t, n, r) {
		if (e.length === 0) return -1;
		r = gb(r);
		for (var i = 0; i < e.length; i++) {
			var a = e[i];
			if (a.type === t && a.listener === n && gb(a.optionsOrUseCapture) === r) return i;
		}
		return -1;
	}
	function vb(e, t) {
		return e.tag !== 6 && (e = v(e), function(e, t) {
			function n() {
				r = !0;
			}
			if (e.ownerDocument.activeElement === e) return !0;
			var r = !1;
			try {
				e.ownerDocument.addEventListener("focus", n, !0), (e.focus || HTMLElement.prototype.focus).call(e, t);
			} finally {
				e.ownerDocument.removeEventListener("focus", n, !0);
			}
			return r;
		}(e, t));
	}
	function yb(e, t) {
		return t.push(e), !1;
	}
	function bb(e, t) {
		return e.tag === 6 ? !1 : (e = v(e)) === t || e.contains(t) ? (t.blur(), !0) : !1;
	}
	function xb(e, t) {
		return e.tag === 6 || (e = v(e), t.observe(e)), !1;
	}
	ub.prototype.animate = function(e, t) {
		return t = typeof t == "number" ? { duration: t } : S({}, t), t.pseudoElement = this._selector, this._scope.animate(e, t);
	}, ub.prototype.getAnimations = function() {
		for (var e = this._scope, t = this._selector, n = e.getAnimations({ subtree: !0 }), r = [], i = 0; i < n.length; i++) {
			var a = n[i].effect;
			a !== null && a.target === e && a.pseudoElement === t && r.push(n[i]);
		}
		return r;
	}, ub.prototype.getComputedStyle = function() {
		return getComputedStyle(this._scope, this._selector);
	}, fb.prototype.addEventListener = function(e, t, n) {
		var r = null, i = null;
		if (!(n != null && typeof n != "boolean" && (r = n.signal || null) !== null && r.aborted)) {
			this._eventListeners === null && (this._eventListeners = []);
			var a = this._eventListeners;
			if (_b(a, e, t, n) === -1) {
				var o = this, s = t;
				n != null && typeof n != "boolean" && !0 === n.once && (s = function(r) {
					o.removeEventListener(e, t, n), typeof t == "function" ? t.call(this, r) : t.handleEvent(r);
				}), r !== null && (i = o.removeEventListener.bind(o, e, t, n), r.addEventListener("abort", i, { once: !0 }), i = r.removeEventListener.bind(r, "abort", i)), r = hb(n), a.push({
					type: e,
					listener: t,
					optionsOrUseCapture: n,
					attachedListener: s,
					cleanup: i
				}), d(this._fragmentFiber.child, !1, pb, e, s, r);
			}
			this._eventListeners = a;
		}
	}, fb.prototype.removeEventListener = function(e, t, n) {
		var r = this._eventListeners;
		if (r !== null && (t = _b(r, e, t, n)) !== -1) {
			var i = r[t];
			n = i.attachedListener;
			var a = i.cleanup;
			i = hb(i.optionsOrUseCapture), d(this._fragmentFiber.child, !1, mb, e, n, i), r.splice(t, 1), a !== null && a();
		}
	}, fb.prototype.dispatchEvent = function(e) {
		var t = p(this._fragmentFiber);
		if (t === null) return !0;
		t = v(t);
		var n = this._eventListeners;
		if (n !== null && 0 < n.length || !e.bubbles) {
			var r = t.nodeType === 9 ? t.createComment("") : document.createTextNode("");
			if (n) for (var i = 0; i < n.length; i++) {
				var a = n[i];
				r.addEventListener(a.type, a.attachedListener, hb(a.optionsOrUseCapture));
			}
			if (t.appendChild(r), e = r.dispatchEvent(e), n) for (i = 0; i < n.length; i++) a = n[i], r.removeEventListener(a.type, a.attachedListener, hb(a.optionsOrUseCapture));
			return t.removeChild(r), e;
		}
		return t.dispatchEvent(e);
	}, fb.prototype.focus = function(e) {
		d(this._fragmentFiber.child, !0, vb, e, void 0, void 0);
	}, fb.prototype.focusLast = function(e) {
		var t = [];
		d(this._fragmentFiber.child, !0, yb, t, void 0, void 0);
		for (var n = t.length - 1; 0 <= n && !vb(t[n], e); n--);
	}, fb.prototype.blur = function() {
		var e = p(this._fragmentFiber);
		e !== null && (e = v(e), (e = h6(e).activeElement) !== null && d(this._fragmentFiber.child, !1, bb, e, void 0, void 0));
	}, fb.prototype.observeUsing = function(e) {
		this._observers === null && (this._observers = /* @__PURE__ */ new Set()), this._observers.add(e), d(this._fragmentFiber.child, !1, xb, e, void 0, void 0);
	}, fb.prototype.unobserveUsing = function(e) {
		var t = this._observers;
		if (t !== null && t.has(e)) {
			t.delete(e), d(this._fragmentFiber.child, !1, Sb, e, void 0, void 0);
			for (var n = t = 0; n < Cb.length; n++) {
				var r = Cb[n];
				r.fragmentInstance === this && r.observer === e ? e.unobserve(r.instance) : Cb[t++] = r;
			}
			Cb.length = t;
		}
	};
	function Sb(e, t) {
		return e.tag === 6 || (e = v(e), t.unobserve(e)), !1;
	}
	var Cb = [], wb = !1;
	function Tb(e, t) {
		if (e.tag === 6) {
			e = e.stateNode;
			var n = e.ownerDocument.createRange();
			n.selectNodeContents(e), t.push.apply(t, n.getClientRects());
		} else e = v(e), t.push.apply(t, e.getClientRects());
		return !1;
	}
	function Eb(e, t) {
		var n = e.ownerDocument.createRange();
		n.selectNodeContents(e), e = n.getBoundingClientRect(), window.scrollTo(window.scrollX + e.left, t ? window.scrollY + e.top : window.scrollY + e.bottom - window.innerHeight);
	}
	fb.prototype.getClientRects = function() {
		var e = [];
		return d(this._fragmentFiber.child, !1, Tb, e, void 0, void 0), e;
	}, fb.prototype.getRootNode = function(e) {
		var t = p(this._fragmentFiber);
		return t === null ? this : v(t).getRootNode(e);
	}, fb.prototype.compareDocumentPosition = function(e) {
		var t = p(this._fragmentFiber);
		if (t === null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		var n = [];
		d(this._fragmentFiber.child, !1, yb, n, void 0, void 0);
		var r = v(t);
		if (n.length === 0) {
			if (n = r, h(this._fragmentFiber)) {
				e: {
					for (t = this._fragmentFiber.return; t !== null;) {
						if (t.tag === 4) {
							t = t.stateNode.containerInfo;
							break e;
						}
						if (t.tag === 3 || t.tag === 5 || t.tag === 27) break;
						t = t.return;
					}
					t = null;
				}
				t != null && (n = t);
			}
			t = this._fragmentFiber;
			var i = r = n.compareDocumentPosition(e);
			return n === e ? i = Node.DOCUMENT_POSITION_CONTAINS : r & Node.DOCUMENT_POSITION_CONTAINED_BY && ((n = g(t)[1]) === null ? i = Node.DOCUMENT_POSITION_PRECEDING : (e = v(n).compareDocumentPosition(e), i = e === 0 || e & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING)), i |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
		}
		t = v(n[0]), i = v(n[n.length - 1]);
		var a = h(this._fragmentFiber) ? t.parentElement : r;
		if (a == null) return Node.DOCUMENT_POSITION_DISCONNECTED;
		r = a.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_CONTAINED_BY, a = a.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_CONTAINED_BY;
		var o = t.compareDocumentPosition(e), s = i.compareDocumentPosition(e), c = o & Node.DOCUMENT_POSITION_CONTAINED_BY || s & Node.DOCUMENT_POSITION_CONTAINED_BY;
		return s = r && a && o & Node.DOCUMENT_POSITION_FOLLOWING && s & Node.DOCUMENT_POSITION_PRECEDING, (t = r && t === e || a && i === e || c || s ? Node.DOCUMENT_POSITION_CONTAINED_BY : !r && t === e || !a && i === e ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : o) & Node.DOCUMENT_POSITION_DISCONNECTED || t & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || function(e, t, n, r, i) {
			var a = or(i);
			if (e & Node.DOCUMENT_POSITION_CONTAINED_BY) {
				if (n = !!a) e: {
					for (; a !== null;) {
						if (a.tag === 7 && (a === t || a.alternate === t)) {
							n = !0;
							break e;
						}
						a = a.return;
					}
					n = !1;
				}
				return n;
			}
			if (e & Node.DOCUMENT_POSITION_CONTAINS) {
				if (a === null) return a = i.ownerDocument, i === a || i === a.documentElement || i === a.body;
				e: {
					for (a = t, t = p(t); a !== null;) {
						if (!(a.tag !== 5 && a.tag !== 3 && a.tag !== 27 || a !== t && a.alternate !== t)) {
							a = !0;
							break e;
						}
						a = a.return;
					}
					a = !1;
				}
				return a;
			}
			return e & Node.DOCUMENT_POSITION_PRECEDING ? ((t = !!a) && !(t = a === n) && ((t = x(n, a, ne)) === null ? t = !1 : (d(t, !0, ee, a, n), a = y, y = null, t = a !== null)), t) : e & Node.DOCUMENT_POSITION_FOLLOWING ? ((t = !!a) && !(t = a === r) && ((t = x(r, a, ne)) === null ? t = !1 : (d(t, !0, te, a, r), a = y, b = y = null, t = a !== null)), t) : !1;
		}(t, this._fragmentFiber, n[0], n[n.length - 1], e) ? t : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
	}, fb.prototype.scrollIntoView = function(e) {
		if (typeof e == "object") throw Error(i(566));
		var t = [];
		d(this._fragmentFiber.child, !1, yb, t, void 0, void 0);
		var n = !1 !== e;
		if (t.length === 0) {
			var r = g(this._fragmentFiber);
			if ((r = n ? r[1] || r[0] || p(this._fragmentFiber) : r[0] || r[1]) === null) return;
			if (r.tag === 6) {
				e = v(r), Eb(e, n);
				return;
			}
			if ((r = v(r)).nodeType !== 9) {
				if (r.nodeType === 11) {
					(n = "host" in r ? r.host : null) !== null && n.scrollIntoView(e);
					return;
				}
				r.scrollIntoView(e);
			}
		}
		for (r = n ? t.length - 1 : 0; r !== (n ? -1 : t.length);) {
			var a = t[r];
			a.tag === 6 ? (a = v(a), Eb(a, n)) : v(a).scrollIntoView(e), r += n ? -1 : 1;
		}
	};
	function e8(e, t) {
		return e = v(e), t8(e, t), !1;
	}
	function t8(e, t) {
		e.reactFragments ??= /* @__PURE__ */ new Set(), e.reactFragments.add(t);
	}
	function n8(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.addEventListener(i.type, i.attachedListener, hb(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && ((n = t._observers) !== null && n.forEach(function(n) {
			for (var r = 0, i = 0; i < Cb.length; i++) {
				var a = Cb[i];
				(a.fragmentInstance !== t || a.observer !== n || a.instance !== e) && (Cb[r++] = a);
			}
			Cb.length = r, n.observe(e);
		}), t8(e, t));
	}
	function r8(e, t) {
		var n = t._eventListeners;
		if (n !== null) for (var r = 0; r < n.length; r++) {
			var i = n[r];
			e.removeEventListener(i.type, i.attachedListener, hb(i.optionsOrUseCapture));
		}
		e.nodeType !== 3 && ((n = t._observers) !== null && n.forEach(function(n) {
			typeof n.rootMargin == "string" ? function(e, t, n) {
				Cb.push({
					fragmentInstance: e,
					observer: t,
					instance: n
				}), wb || (wb = !0, function(e) {
					w6(function() {
						w6(function(t) {
							return e(t);
						});
					});
				}(function() {
					wb = !1;
					var e = Cb;
					Cb = [];
					for (var t = 0; t < e.length; t++) {
						var n = e[t];
						n.observer.unobserve(n.instance);
					}
				}));
			}(t, n, e) : n.unobserve(e);
		}), e.reactFragments != null && e.reactFragments.delete(t));
	}
	function i8(e) {
		var t = e.firstChild;
		for (t && t.nodeType === 10 && (t = t.nextSibling); t;) {
			var n = t;
			switch (t = t.nextSibling, n.nodeName) {
				case "HTML":
				case "HEAD":
				case "BODY":
					i8(n), ar(n);
					continue;
				case "SCRIPT":
				case "STYLE": continue;
				case "LINK": if (n.rel.toLowerCase() === "stylesheet") continue;
			}
			e.removeChild(n);
		}
	}
	function a8(e, t, n, r) {
		for (; e.nodeType === 1;) {
			var i = n;
			if (e.nodeName.toLowerCase() !== t.toLowerCase()) {
				if (!r && (e.nodeName !== "INPUT" || e.type !== "hidden")) break;
			} else if (!r) {
				if (t === "input" && e.type === "hidden") {
					var a = i.name == null ? null : "" + i.name;
					if (i.type === "hidden" && e.getAttribute("name") === a) return e;
				} else return e;
			} else if (!e[rr]) switch (t) {
				case "meta":
					if (!e.hasAttribute("itemprop")) break;
					return e;
				case "link":
					if ((a = e.getAttribute("rel")) === "stylesheet" && e.hasAttribute("data-precedence") || a !== i.rel || e.getAttribute("href") !== (i.href == null || i.href === "" ? null : i.href) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin) || e.getAttribute("title") !== (i.title == null ? null : i.title)) break;
					return e;
				case "style":
					if (e.hasAttribute("data-precedence")) break;
					return e;
				case "script":
					if (((a = e.getAttribute("src")) !== (i.src == null ? null : i.src) || e.getAttribute("type") !== (i.type == null ? null : i.type) || e.getAttribute("crossorigin") !== (i.crossOrigin == null ? null : i.crossOrigin)) && a && e.hasAttribute("async") && !e.hasAttribute("itemprop")) break;
					return e;
				default: return e;
			}
			if ((e = d8(e.nextSibling)) === null) break;
		}
		return null;
	}
	function o8(e, t, n) {
		if (t === "") return null;
		for (; e.nodeType !== 3;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !n || (e = d8(e.nextSibling)) === null) return null;
		return e;
	}
	function s8(e, t) {
		for (; e.nodeType !== 8;) if ((e.nodeType !== 1 || e.nodeName !== "INPUT" || e.type !== "hidden") && !t || (e = d8(e.nextSibling)) === null) return null;
		return e;
	}
	function c8(e) {
		return e.data === "$?" || e.data === "$~";
	}
	function l8(e) {
		return e.data === "$!" || e.data === "$?" && e.ownerDocument.readyState !== "loading";
	}
	function u8(e, t) {
		var n = e.ownerDocument;
		if (e.data === "$~") e._reactRetry = t;
		else if (e.data !== "$?" || n.readyState !== "loading") t();
		else {
			var r = function() {
				t(), n.removeEventListener("DOMContentLoaded", r);
			};
			n.addEventListener("DOMContentLoaded", r), e._reactRetry = r;
		}
	}
	function d8(e) {
		for (; e != null; e = e.nextSibling) {
			var t = e.nodeType;
			if (t === 1 || t === 3) break;
			if (t === 8) {
				if ((t = e.data) === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F") break;
				if (t === "/$" || t === "/&") return null;
			}
		}
		return e;
	}
	var f8 = null;
	function p8(e) {
		e = e.nextSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "/$" || n === "/&") {
					if (t === 0) return d8(e.nextSibling);
					t--;
				} else n !== "$" && n !== "$!" && n !== "$?" && n !== "$~" && n !== "&" || t++;
			}
			e = e.nextSibling;
		}
		return null;
	}
	function m8(e) {
		e = e.previousSibling;
		for (var t = 0; e;) {
			if (e.nodeType === 8) {
				var n = e.data;
				if (n === "$" || n === "$!" || n === "$?" || n === "$~" || n === "&") {
					if (t === 0) return e;
					t--;
				} else n !== "/$" && n !== "/&" || t++;
			}
			e = e.previousSibling;
		}
		return null;
	}
	function h8(e, t, n) {
		switch (t = h6(n), e) {
			case "html":
				if (!(e = t.documentElement)) throw Error(i(452));
				return e;
			case "head":
				if (!(e = t.head)) throw Error(i(453));
				return e;
			case "body":
				if (!(e = t.body)) throw Error(i(454));
				return e;
			default: throw Error(i(451));
		}
	}
	function g8(e, t, n) {
		for (var r in n) {
			var i = n[r];
			n.hasOwnProperty(r) && i != null && $(e, t, r, null, u6, i);
		}
		n.dangerouslySetInnerHTML != null && (e.textContent = ""), e.onclick === hi && (e.onclick = null), ar(e);
	}
	function _8(e) {
		for (var t = e.attributes; t.length;) e.removeAttributeNode(t[0]);
		ar(e);
	}
	var v8 = /* @__PURE__ */ new Map(), y8 = /* @__PURE__ */ new Set();
	function b8(e) {
		if (typeof e.getRootNode == "function") {
			var t = e.getRootNode();
			if (t.nodeType === 9 || t.nodeType === 11) return t;
		}
		return e.nodeType === 9 ? e : e.ownerDocument;
	}
	var x8 = T.d;
	T.d = {
		f: function() {
			var e = x8.f(), t = w2();
			return e || t;
		},
		r: function(e) {
			var t = sr(e);
			t !== null && t.tag === 5 && t.type === "form" ? hh(t) : x8.r(e);
		},
		D: function(e) {
			x8.D(e), C8("dns-prefetch", e, null);
		},
		C: function(e, t) {
			x8.C(e, t), C8("preconnect", e, t);
		},
		L: function(e, t, n) {
			x8.L(e, t, n);
			var r = S8;
			if (r && e && t) {
				var i = "link[rel=\"preload\"][as=\"" + ti(t) + "\"]";
				t === "image" && n && n.imageSrcSet ? (i += "[imagesrcset=\"" + ti(n.imageSrcSet) + "\"]", typeof n.imageSizes == "string" && (i += "[imagesizes=\"" + ti(n.imageSizes) + "\"]")) : i += "[href=\"" + ti(e) + "\"]";
				var a = i;
				switch (t) {
					case "style":
						a = T8(e);
						break;
					case "script": a = nx(e);
				}
				if (!(v8.has(a) || (e = S({
					rel: "preload",
					href: t === "image" && n && n.imageSrcSet ? void 0 : e,
					as: t
				}, n), v8.set(a, e), r.querySelector(i) !== null || t === "style" && r.querySelector(E8(a)) || t === "script" && r.querySelector(rx(a))))) {
					var o = r.createElement("link");
					l6(o, "link", e), t === "style" && (o[ir] = !0, o.onload = o.onerror = function() {
						dr(o);
					}), ur(o), r.head.appendChild(o);
				}
			}
		},
		m: function(e, t) {
			x8.m(e, t);
			var n = S8;
			if (n && e) {
				var r = t && typeof t.as == "string" ? t.as : "script", i = "link[rel=\"modulepreload\"][as=\"" + ti(r) + "\"][href=\"" + ti(e) + "\"]", a = i;
				switch (r) {
					case "audioworklet":
					case "paintworklet":
					case "serviceworker":
					case "sharedworker":
					case "worker":
					case "script": a = nx(e);
				}
				if (!v8.has(a) && (e = S({
					rel: "modulepreload",
					href: e
				}, t), v8.set(a, e), n.querySelector(i) === null)) {
					switch (r) {
						case "audioworklet":
						case "paintworklet":
						case "serviceworker":
						case "sharedworker":
						case "worker":
						case "script": if (n.querySelector(rx(a))) return;
					}
					r = n.createElement("link"), l6(r, "link", e), ur(r), n.head.appendChild(r);
				}
			}
		},
		X: function(e, t) {
			x8.X(e, t);
			var n = S8;
			if (n && e) {
				var r = lr(n).hoistableScripts, i = nx(e), a = r.get(i);
				a || ((a = n.querySelector(rx(i))) || (e = S({
					src: e,
					async: !0
				}, t), (t = v8.get(i)) && sx(e, t), a = n.createElement("script"), ur(a), l6(a, "link", e), n.head.appendChild(a)), a = {
					type: "script",
					instance: a,
					count: 1,
					state: null
				}, r.set(i, a));
			}
		},
		S: function(e, t, n) {
			x8.S(e, t, n);
			var r = S8;
			if (r && e) {
				var i = lr(r).hoistableStyles, a = T8(e);
				t ||= "default";
				var o = i.get(a);
				if (!o) {
					var s = {
						loading: 0,
						preload: null
					};
					if (o = r.querySelector(E8(a))) s.loading = 5;
					else {
						e = S({
							rel: "stylesheet",
							href: e,
							"data-precedence": t
						}, n), (n = v8.get(a)) && ox(e, n);
						var c = o = r.createElement("link");
						ur(c), l6(c, "link", e), c._p = new Promise(function(e, t) {
							c.onload = e, c.onerror = t;
						}), c.addEventListener("load", function() {
							s.loading |= 1;
						}), c.addEventListener("error", function() {
							s.loading |= 2;
						}), s.loading |= 4, ax(o, t, r);
					}
					o = {
						type: "stylesheet",
						instance: o,
						count: 1,
						state: s
					}, i.set(a, o);
				}
			}
		},
		M: function(e, t) {
			x8.M(e, t);
			var n = S8;
			if (n && e) {
				var r = lr(n).hoistableScripts, i = nx(e), a = r.get(i);
				a || ((a = n.querySelector(rx(i))) || (e = S({
					src: e,
					async: !0,
					type: "module"
				}, t), (t = v8.get(i)) && sx(e, t), a = n.createElement("script"), ur(a), l6(a, "link", e), n.head.appendChild(a)), a = {
					type: "script",
					instance: a,
					count: 1,
					state: null
				}, r.set(i, a));
			}
		}
	};
	var S8 = typeof document > "u" ? null : document;
	function C8(e, t, n) {
		var r = S8;
		if (r && typeof t == "string" && t) {
			var i = ti(t);
			i = "link[rel=\"" + e + "\"][href=\"" + i + "\"]", typeof n == "string" && (i += "[crossorigin=\"" + n + "\"]"), y8.has(i) || (y8.add(i), e = {
				rel: e,
				crossOrigin: n,
				href: t
			}, r.querySelector(i) === null && (t = r.createElement("link"), l6(t, "link", e), ur(t), r.head.appendChild(t)));
		}
	}
	function w8(e, t, n, r) {
		var a = (a = O.current) ? b8(a) : null;
		if (!a) throw Error(i(446));
		switch (e) {
			case "meta":
			case "title": return null;
			case "style": return typeof n.precedence == "string" && typeof n.href == "string" ? (n = T8(n.href), t = lr(a).hoistableStyles, (r = t.get(n)) || (r = {
				type: "style",
				instance: null,
				count: 0,
				state: null
			}, t.set(n, r)), r) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			case "link":
				if (n.rel === "stylesheet" && typeof n.href == "string" && typeof n.precedence == "string") {
					e = T8(n.href);
					var o = lr(a).hoistableStyles, s = o.get(e);
					if (s || (a = a.ownerDocument || a, s = {
						type: "stylesheet",
						instance: null,
						count: 0,
						state: {
							loading: 0,
							preload: null
						}
					}, o.set(e, s), (o = a.querySelector(E8(e))) ? o._p || (s.instance = o, s.state.loading = 5) : ((o = v8.get(e)) || (o = {
						rel: "preload",
						as: "style",
						href: n.href,
						crossOrigin: n.crossOrigin,
						integrity: n.integrity,
						media: n.media,
						hrefLang: n.hrefLang,
						referrerPolicy: n.referrerPolicy
					}, v8.set(e, o)), tx(a, e, o, s.state))), t && r === null) throw Error(i(528, ""));
					return s;
				}
				if (t && r !== null) throw Error(i(529, ""));
				return null;
			case "script": return t = n.async, typeof (n = n.src) == "string" && t && typeof t != "function" && typeof t != "symbol" ? (n = nx(n), t = lr(a).hoistableScripts, (r = t.get(n)) || (r = {
				type: "script",
				instance: null,
				count: 0,
				state: null
			}, t.set(n, r)), r) : {
				type: "void",
				instance: null,
				count: 0,
				state: null
			};
			default: throw Error(i(444, e));
		}
	}
	function T8(e) {
		return "href=\"" + ti(e) + "\"";
	}
	function E8(e) {
		return "link[rel=\"stylesheet\"][" + e + "]";
	}
	function ex(e) {
		return S({}, e, {
			"data-precedence": e.precedence,
			precedence: null
		});
	}
	function tx(e, t, n, r) {
		if (t = e.querySelector("link[rel=\"preload\"][as=\"style\"][" + t + "]")) {
			if (!0 !== t[ir]) {
				r.loading = 1;
				return;
			}
		} else t = e.createElement("link"), t[ir] = !0, t.onload = t.onerror = dr.bind(null, t), l6(t, "link", n), ur(t), e.head.appendChild(t);
		r.preload = t, t.addEventListener("load", function() {
			return r.loading |= 1;
		}), t.addEventListener("error", function() {
			return r.loading |= 2;
		});
	}
	function nx(e) {
		return "[src=\"" + ti(e) + "\"]";
	}
	function rx(e) {
		return "script[async]" + e;
	}
	function ix(e, t, n) {
		if (t.count++, t.instance === null) switch (t.type) {
			case "style":
				var r = e.querySelector("style[data-href~=\"" + ti(n.href) + "\"]");
				if (r) return t.instance = r, ur(r), r;
				var a = S({}, n, {
					"data-href": n.href,
					"data-precedence": n.precedence,
					href: null,
					precedence: null
				});
				return r = (e.ownerDocument || e).createElement("style"), ur(r), l6(r, "style", a), ax(r, n.precedence, e), t.instance = r;
			case "stylesheet":
				a = T8(n.href);
				var o = e.querySelector(E8(a));
				if (o) return t.state.loading |= 4, t.instance = o, ur(o), o;
				r = ex(n), (a = v8.get(a)) && ox(r, a), o = (e.ownerDocument || e).createElement("link"), ur(o);
				var s = o;
				return s._p = new Promise(function(e, t) {
					s.onload = e, s.onerror = t;
				}), l6(o, "link", r), t.state.loading |= 4, ax(o, n.precedence, e), t.instance = o;
			case "script": return o = nx(n.src), (a = e.querySelector(rx(o))) ? (t.instance = a, ur(a), a) : (r = n, (a = v8.get(o)) && (r = S({}, n), sx(r, a)), e = e.ownerDocument || e, a = e.createElement("script"), ur(a), l6(a, "link", r), e.head.appendChild(a), t.instance = a);
			case "void": return null;
			default: throw Error(i(443, t.type));
		}
		else t.type === "stylesheet" && !(t.state.loading & 4) && (r = t.instance, t.state.loading |= 4, ax(r, n.precedence, e));
		return t.instance;
	}
	function ax(e, t, n) {
		for (var r = n.querySelectorAll("link[rel=\"stylesheet\"][data-precedence],style[data-precedence]"), i = r.length ? r[r.length - 1] : null, a = i, o = 0; o < r.length; o++) {
			var s = r[o];
			if (s.dataset.precedence === t) a = s;
			else if (a !== i) break;
		}
		a ? a.parentNode.insertBefore(e, a.nextSibling) : (t = n.nodeType === 9 ? n.head : n).insertBefore(e, t.firstChild);
	}
	function ox(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.title ??= t.title;
	}
	function sx(e, t) {
		e.crossOrigin ??= t.crossOrigin, e.referrerPolicy ??= t.referrerPolicy, e.integrity ??= t.integrity;
	}
	var cx = null;
	function lx(e, t, n) {
		if (cx === null) {
			var r = /* @__PURE__ */ new Map(), i = cx = /* @__PURE__ */ new Map();
			i.set(n, r);
		} else i = cx, (r = i.get(n)) || (r = /* @__PURE__ */ new Map(), i.set(n, r));
		if (r.has(e)) return r;
		for (r.set(e, null), n = n.getElementsByTagName(e), i = 0; i < n.length; i++) {
			var a = n[i];
			if (!(a[rr] || a[Cn] || e === "link" && a.getAttribute("rel") === "stylesheet") && a.namespaceURI !== "http://www.w3.org/2000/svg") {
				var o = a.getAttribute(t) || "";
				o = e + o;
				var s = r.get(o);
				s ? s.push(a) : r.set(o, [a]);
			}
		}
		return r;
	}
	function ux(e, t, n) {
		(e = e.ownerDocument || e).head.insertBefore(n, t === "title" ? e.querySelector("head > title") : null);
	}
	function dx(e, t) {
		return e === "img" && t.src != null && t.src !== "" && t.onLoad == null && t.loading !== "lazy";
	}
	function fx(e) {
		return !(e.type === "stylesheet" && !(e.state.loading & 3));
	}
	function px(e) {
		return (e.width || 100) * (e.height || 100) * (typeof devicePixelRatio == "number" ? devicePixelRatio : 1) * .25;
	}
	function mx(e, t) {
		typeof t.decode == "function" && (e.imgCount++, t.complete || (e.imgBytes += px(t), e.suspenseyImages.push(t)), e = yx.bind(e), t.decode().then(e, e));
	}
	function hx(e, t, n, r) {
		if (n.type === "stylesheet" && (typeof r.media != "string" || !1 !== matchMedia(r.media).matches) && !(n.state.loading & 4)) {
			if (n.instance === null) {
				var i = T8(r.href), a = t.querySelector(E8(i));
				if (a) {
					typeof (t = a._p) == "object" && t && typeof t.then == "function" && (e.count++, e = vx.bind(e), t.then(e, e)), n.state.loading |= 4, n.instance = a, ur(a);
					return;
				}
				a = t.ownerDocument || t, r = ex(r), (i = v8.get(i)) && ox(r, i), a = a.createElement("link"), ur(a);
				var o = a;
				o._p = new Promise(function(e, t) {
					o.onload = e, o.onerror = t;
				}), l6(a, "link", r), n.instance = a;
			}
			e.stylesheets === null && (e.stylesheets = /* @__PURE__ */ new Map()), e.stylesheets.set(n, t), (t = n.state.preload) && !(n.state.loading & 3) && (e.count++, n = vx.bind(e), t.addEventListener("load", n), t.addEventListener("error", n));
		}
	}
	var gx = 0;
	function _x(e) {
		if (e.count === 0 && (e.imgCount === 0 || !e.waitingForImages)) {
			if (e.stylesheets) xx(e, e.stylesheets);
			else if (e.unsuspend) {
				var t = e.unsuspend;
				e.unsuspend = null, t();
			}
		}
	}
	function vx() {
		this.count--, _x(this);
	}
	function yx() {
		this.imgCount--, _x(this);
	}
	var bx = null;
	function xx(e, t) {
		e.stylesheets = null, e.unsuspend !== null && (e.count++, bx = /* @__PURE__ */ new Map(), t.forEach(Sx, e), bx = null, vx.call(e));
	}
	function Sx(e, t) {
		if (!(t.state.loading & 4)) {
			var n = bx.get(e);
			if (n) var r = n.get(null);
			else {
				n = /* @__PURE__ */ new Map(), bx.set(e, n);
				for (var i = e.querySelectorAll("link[data-precedence],style[data-precedence]"), a = 0; a < i.length; a++) {
					var o = i[a];
					(o.nodeName === "LINK" || o.getAttribute("media") !== "not all") && (n.set(o.dataset.precedence, o), r = o);
				}
				r && n.set(null, r);
			}
			i = t.instance, o = i.getAttribute("data-precedence"), (a = n.get(o) || r) === r && n.set(null, i), n.set(o, i), this.count++, r = vx.bind(this), i.addEventListener("load", r), i.addEventListener("error", r), a ? a.parentNode.insertBefore(i, a.nextSibling) : (e = e.nodeType === 9 ? e.head : e).insertBefore(i, e.firstChild), t.state.loading |= 4;
		}
	}
	var Cx = {
		$$typeof: le,
		Provider: null,
		Consumer: null,
		_currentValue: Te,
		_currentValue2: Te,
		_threadCount: 0
	};
	function wx(e, t, n, r, i, a, o, s, c) {
		this.tag = 1, this.containerInfo = e, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = pn(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = pn(0), this.hiddenUpdates = pn(null), this.identifierPrefix = r, this.onUncaughtError = i, this.onCaughtError = a, this.onRecoverableError = o, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = c, this.transitionTypes = null, this.incompleteTransitions = /* @__PURE__ */ new Map();
	}
	function Tx(e, t, n, r, i, a) {
		i = function(e) {
			return e ? e = wc : wc;
		}(i), r.context === null ? r.context = i : r.pendingContext = i, r = rf(t), r.payload = { element: n }, (a = a === void 0 ? null : a) !== null && (r.callback = a), (n = af(e, r, t)) !== null && (y2(n, e, t), of(n, e, t));
	}
	function Ex(e, t) {
		if ((e = e.memoizedState) !== null && e.dehydrated !== null) {
			var n = e.retryLane;
			e.retryLane = n !== 0 && n < t ? n : t;
		}
	}
	function e5(e, t) {
		Ex(e, t), (e = e.alternate) && Ex(e, t);
	}
	function t5(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = xc(e, 67108864);
			t !== null && y2(t, e, 67108864), e5(e, 67108864);
		}
	}
	function n5(e) {
		if (e.tag === 13 || e.tag === 31) {
			var t = g2();
			t = vn(t);
			var n = xc(e, t);
			n !== null && y2(n, e, t), e5(e, t);
		}
	}
	var r5 = !0;
	function i5(e, t, n, r) {
		var i = w.T;
		w.T = null;
		var a = T.p;
		try {
			T.p = 2, o5(e, t, n, r);
		} finally {
			T.p = a, w.T = i;
		}
	}
	function a5(e, t, n, r) {
		var i = w.T;
		w.T = null;
		var a = T.p;
		try {
			T.p = 8, o5(e, t, n, r);
		} finally {
			T.p = a, w.T = i;
		}
	}
	function o5(e, t, n, r) {
		if (r5) {
			var i = s5(r);
			if (i === null) E3(e, t, r, c5, n), y5(e, r);
			else if (function(e, t, n, r, i) {
				switch (t) {
					case "focusin": return f5 = b5(f5, e, t, n, r, i), !0;
					case "dragenter": return p5 = b5(p5, e, t, n, r, i), !0;
					case "mouseover": return m5 = b5(m5, e, t, n, r, i), !0;
					case "pointerover":
						var a = i.pointerId;
						return h5.set(a, b5(h5.get(a) || null, e, t, n, r, i)), !0;
					case "gotpointercapture": return a = i.pointerId, g5.set(a, b5(g5.get(a) || null, e, t, n, r, i)), !0;
				}
				return !1;
			}(i, e, t, n, r)) r.stopPropagation();
			else if (y5(e, r), t & 4 && -1 < v5.indexOf(e)) {
				for (; i !== null;) {
					var a = sr(i);
					if (a !== null) switch (a.tag) {
						case 3:
							if ((a = a.stateNode).current.memoizedState.isDehydrated) {
								var o = sn(a.pendingLanes);
								if (o !== 0) {
									var s = a;
									for (s.pendingLanes |= 2, s.entangledLanes |= 2; o;) {
										var c = 1 << 31 - en(o);
										s.entanglements[1] |= c, o &= ~c;
									}
									c3(a), !(J & 6) && (t2 = _t() + 500, l3(0, !1));
								}
							}
							break;
						case 31:
						case 13: (s = xc(a, 2)) !== null && y2(s, a, 2), w2(), e5(a, 2);
					}
					if ((a = s5(r)) === null && E3(e, t, r, c5, n), a === i) break;
					i = a;
				}
				i !== null && r.stopPropagation();
			} else E3(e, t, r, null, n);
		}
	}
	function s5(e) {
		return e = _i(e), l5(e);
	}
	var c5 = null;
	function l5(e) {
		if (c5 = null, (e = or(e)) !== null) {
			var t = a(e);
			if (t === null) e = null;
			else {
				var n = t.tag;
				if (n === 13) {
					if ((e = o(t)) !== null) return e;
					e = null;
				} else if (n === 31) {
					if ((e = s(t)) !== null) return e;
					e = null;
				} else if (n === 3) {
					if (t.stateNode.current.memoizedState.isDehydrated) return t.tag === 3 ? t.stateNode.containerInfo : null;
					e = null;
				} else t !== e && (e = null);
			}
		}
		return c5 = e, null;
	}
	function u5(e) {
		switch (e) {
			case "beforetoggle":
			case "cancel":
			case "click":
			case "close":
			case "contextmenu":
			case "copy":
			case "cut":
			case "auxclick":
			case "dblclick":
			case "dragend":
			case "dragstart":
			case "drop":
			case "focusin":
			case "focusout":
			case "input":
			case "invalid":
			case "keydown":
			case "keypress":
			case "keyup":
			case "mousedown":
			case "mouseup":
			case "paste":
			case "pause":
			case "play":
			case "pointercancel":
			case "pointerdown":
			case "pointerup":
			case "ratechange":
			case "reset":
			case "seeked":
			case "submit":
			case "toggle":
			case "touchcancel":
			case "touchend":
			case "touchstart":
			case "volumechange":
			case "change":
			case "selectionchange":
			case "textInput":
			case "compositionstart":
			case "compositionend":
			case "compositionupdate":
			case "beforeblur":
			case "afterblur":
			case "beforeinput":
			case "blur":
			case "fullscreenchange":
			case "fullscreenerror":
			case "focus":
			case "hashchange":
			case "popstate":
			case "select":
			case "selectstart": return 2;
			case "drag":
			case "dragenter":
			case "dragexit":
			case "dragleave":
			case "dragover":
			case "mousemove":
			case "mouseout":
			case "mouseover":
			case "pointermove":
			case "pointerout":
			case "pointerover":
			case "resize":
			case "scroll":
			case "touchmove":
			case "wheel":
			case "mouseenter":
			case "mouseleave":
			case "pointerenter":
			case "pointerleave": return 8;
			case "message": switch (vt()) {
				case yt: return 2;
				case bt: return 8;
				case xt:
				case St: return 32;
				case Ct: return 268435456;
				default: return 32;
			}
			default: return 32;
		}
	}
	var d5 = !1, f5 = null, p5 = null, m5 = null, h5 = /* @__PURE__ */ new Map(), g5 = /* @__PURE__ */ new Map(), _5 = [], v5 = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");
	function y5(e, t) {
		switch (e) {
			case "focusin":
			case "focusout":
				f5 = null;
				break;
			case "dragenter":
			case "dragleave":
				p5 = null;
				break;
			case "mouseover":
			case "mouseout":
				m5 = null;
				break;
			case "pointerover":
			case "pointerout":
				h5.delete(t.pointerId);
				break;
			case "gotpointercapture":
			case "lostpointercapture": g5.delete(t.pointerId);
		}
	}
	function b5(e, t, n, r, i, a) {
		return e === null || e.nativeEvent !== a ? (e = {
			blockedOn: t,
			domEventName: n,
			eventSystemFlags: r,
			nativeEvent: a,
			targetContainers: [i]
		}, t !== null && (t = sr(t)) !== null && t5(t)) : (e.eventSystemFlags |= r, t = e.targetContainers, i !== null && t.indexOf(i) === -1 && t.push(i)), e;
	}
	function x5(e) {
		var t = or(e.target);
		if (t !== null) {
			var n = a(t);
			if (n !== null) {
				if ((t = n.tag) === 13) {
					if ((t = o(n)) !== null) {
						e.blockedOn = t, xn(e.priority, function() {
							n5(n);
						});
						return;
					}
				} else if (t === 31) {
					if ((t = s(n)) !== null) {
						e.blockedOn = t, xn(e.priority, function() {
							n5(n);
						});
						return;
					}
				} else if (t === 3 && n.stateNode.current.memoizedState.isDehydrated) {
					e.blockedOn = n.tag === 3 ? n.stateNode.containerInfo : null;
					return;
				}
			}
		}
		e.blockedOn = null;
	}
	function S5(e) {
		if (e.blockedOn !== null) return !1;
		for (var t = e.targetContainers; 0 < t.length;) {
			var n = s5(e.nativeEvent);
			if (n === null) {
				n = e.nativeEvent;
				var r = new n.constructor(n.type, n);
				gi = r, n.target.dispatchEvent(r), gi = null;
			} else return (t = sr(n)) !== null && t5(t), e.blockedOn = n, !1;
			t.shift();
		}
		return !0;
	}
	function C5(e, t, n) {
		S5(e) && n.delete(t);
	}
	function w5() {
		d5 = !1, f5 !== null && S5(f5) && (f5 = null), p5 !== null && S5(p5) && (p5 = null), m5 !== null && S5(m5) && (m5 = null), h5.forEach(C5), g5.forEach(C5);
	}
	function T5(e, n) {
		e.blockedOn === n && (e.blockedOn = null, d5 || (d5 = !0, t.unstable_scheduleCallback(t.unstable_NormalPriority, w5)));
	}
	var E5 = null;
	function e7(e) {
		E5 !== e && (E5 = e, t.unstable_scheduleCallback(t.unstable_NormalPriority, function() {
			E5 === e && (E5 = null);
			for (var t = 0; t < e.length; t += 3) {
				var n = e[t], r = e[t + 1], i = e[t + 2];
				if (typeof r != "function") {
					if (l5(r || n) === null) continue;
					break;
				}
				var a = sr(n);
				a !== null && (e.splice(t, 3), t -= 3, ph(a, {
					pending: !0,
					data: i,
					method: n.method,
					action: r
				}, r, i));
			}
		}));
	}
	function t7(e) {
		function t(t) {
			return T5(t, e);
		}
		f5 !== null && T5(f5, e), p5 !== null && T5(p5, e), m5 !== null && T5(m5, e), h5.forEach(t), g5.forEach(t);
		for (var n = 0; n < _5.length; n++) {
			var r = _5[n];
			r.blockedOn === e && (r.blockedOn = null);
		}
		for (; 0 < _5.length && (n = _5[0]).blockedOn === null;) x5(n), n.blockedOn === null && _5.shift();
		if ((n = (e.ownerDocument || e).$$reactFormReplay) != null) for (r = 0; r < n.length; r += 3) {
			var i = n[r], a = n[r + 1], o = i[wn] || null;
			if (typeof a == "function") o || e7(n);
			else if (o) {
				var s = null;
				if (a && a.hasAttribute("formAction")) {
					if (i = a, o = a[wn] || null) s = o.formAction;
					else if (l5(i) !== null) continue;
				} else s = o.action;
				typeof s == "function" ? n[r + 1] = s : (n.splice(r, 3), r -= 3), e7(n);
			}
		}
	}
	function n7() {
		function e(e) {
			e.canIntercept && e.info === "react-transition" && e.intercept({
				handler: function() {
					return new Promise(function(e) {
						return i = e;
					});
				},
				focusReset: "manual",
				scroll: "manual"
			});
		}
		function t() {
			i !== null && (i(), i = null), r || setTimeout(n, 20);
		}
		function n() {
			if (!r && !navigation.transition) {
				var e = navigation.currentEntry;
				e && e.url != null && navigation.navigate(e.url, {
					state: e.getState(),
					info: "react-transition",
					history: "replace"
				});
			}
		}
		if (typeof navigation == "object") {
			var r = !1, i = null;
			return navigation.addEventListener("navigate", e), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(n, 100), function() {
				r = !0, navigation.removeEventListener("navigate", e), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), i !== null && (i(), i = null);
			};
		}
	}
	function r7(e) {
		this._internalRoot = e;
	}
	function i7(e) {
		this._internalRoot = e;
	}
	i7.prototype.render = r7.prototype.render = function(e) {
		var t = this._internalRoot;
		if (t === null) throw Error(i(409));
		Tx(t.current, g2(), e, t, null, null);
	}, i7.prototype.unmount = r7.prototype.unmount = function() {
		var e = this._internalRoot;
		if (e !== null) {
			this._internalRoot = null;
			var t = e.containerInfo;
			Tx(e.current, 2, null, e, null, null), w2(), t[Tn] = null;
		}
	}, i7.prototype.unstable_scheduleHydration = function(e) {
		if (e) {
			var t = bn();
			e = {
				blockedOn: null,
				target: e,
				priority: t
			};
			for (var n = 0; n < _5.length && t !== 0 && t < _5[n].priority; n++);
			_5.splice(n, 0, e), n === 0 && x5(e);
		}
	};
	var a7 = n.version;
	if (a7 !== "19.3.1") throw Error(i(527, a7, "19.3.1"));
	T.findDOMNode = function(e) {
		var t = e._reactInternals;
		if (t === void 0) throw typeof e.render == "function" ? Error(i(188)) : (e = Object.keys(e).join(","), Error(i(268, e)));
		return e = function(e) {
			var t = e.alternate;
			if (!t) {
				if ((t = a(e)) === null) throw Error(i(188));
				return t === e ? e : null;
			}
			for (var n = e, r = t;;) {
				var o = n.return;
				if (o === null) break;
				var s = o.alternate;
				if (s === null) {
					if ((r = o.return) !== null) {
						n = r;
						continue;
					}
					break;
				}
				if (o.child === s.child) {
					for (s = o.child; s;) {
						if (s === n) return c(o), e;
						if (s === r) return c(o), t;
						s = s.sibling;
					}
					throw Error(i(188));
				}
				if (n.return !== r.return) n = o, r = s;
				else {
					for (var l = !1, u = o.child; u;) {
						if (u === n) {
							l = !0, n = o, r = s;
							break;
						}
						if (u === r) {
							l = !0, r = o, n = s;
							break;
						}
						u = u.sibling;
					}
					if (!l) {
						for (u = s.child; u;) {
							if (u === n) {
								l = !0, n = s, r = o;
								break;
							}
							if (u === r) {
								l = !0, r = s, n = o;
								break;
							}
							u = u.sibling;
						}
						if (!l) throw Error(i(189));
					}
				}
				if (n.alternate !== r) throw Error(i(190));
			}
			if (n.tag !== 3) throw Error(i(188));
			return n.stateNode.current === n ? e : t;
		}(t), e = e === null ? null : l(e), e = e === null ? null : e.stateNode;
	};
	var o7 = {
		bundleType: 0,
		version: "19.3.1",
		rendererPackageName: "react-dom",
		currentDispatcherRef: w,
		reconcilerVersion: "19.3.1"
	};
	if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
		var s7 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
		if (!s7.isDisabled && s7.supportsFiber) try {
			N = s7.inject(o7), P = s7;
		} catch {}
	}
	e.createRoot = function(e, t) {
		if (!e || e.nodeType !== 1 && e.nodeType !== 9 && e.nodeType !== 11) throw Error(i(299));
		var n = !1, r = "", a = lg, o = ug, s = dg;
		return t != null && (!0 === t.unstable_strictMode && (n = !0), t.identifierPrefix !== void 0 && (r = t.identifierPrefix), t.onUncaughtError !== void 0 && (a = t.onUncaughtError), t.onCaughtError !== void 0 && (o = t.onCaughtError), t.onRecoverableError !== void 0 && (s = t.onRecoverableError)), t = function(e, t, n, r, i, a, o, s, c, l, u, d) {
			return e = new wx(e, t, n, o, c, l, u, d, s), t = 1, !0 === a && (t |= 24), a = Ec(3, null, null, t), e.current = a, a.stateNode = e, t = wu(), t.refCount++, e.pooledCache = t, t.refCount++, a.memoizedState = {
				element: r,
				isDehydrated: n,
				cache: t
			}, tf(a), e;
		}(e, 1, !1, null, null, n, r, null, a, o, s, n7), e[Tn] = t.current, w3(e), new r7(t);
	};
})), 
// node_modules/react-dom/client.js
n = /* @__PURE__ */ e(((e, t) => {
	function n() {
		if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u" && typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE == "function") try {
			__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(n);
		} catch (e) {
			console.error(e);
		}
	}
	n(), t.exports = h();
})), 
// node_modules/agents/dist/utils.js
_ = /* @__PURE__ */ t(u(), 1), v = n(), y = /* @__PURE__ */ new Set([
	"toJSON",
	"then",
	"catch",
	"finally",
	"valueOf",
	"toString",
	"constructor",
	"prototype",
	"$$typeof",
	"@@toStringTag",
	"asymmetricMatch",
	"nodeType"
]);
function b(e) {
	if (e === e.toUpperCase() && e !== e.toLowerCase()) return e.toLowerCase().replace(/_/g, "-");
	let t = e.replace(/[A-Z]/g, (e) => `-${e.toLowerCase()}`);
	return (t = t.startsWith("-") ? t.slice(1) : t).replace(/_/g, "-").replace(/-$/, "");
}
// node_modules/agents/dist/reconnect-timing.js
function ee() {
	return {
		connectionTimeout: 15e3,
		minReconnectionDelay: 1e3 + Math.floor(Math.random() * 4e3)
	};
}
function te(e, t) {
	return {
		connectionTimeout: e.connectionTimeout ?? t.connectionTimeout,
		minReconnectionDelay: e.minReconnectionDelay ?? t.minReconnectionDelay
	};
}
// node_modules/agents/dist/transport-protocol-BxyngQ_R.js
var ne = "__agents_transport", x = "capnweb", S = "__cf_agent_send";
function re(e, t, n) {
	(
	// node_modules/agents/dist/classPrivateFieldSet2-DwGJfC3w.js
	function(e, t) {
		if (t.has(e)) throw TypeError("Cannot initialize the same private elements twice on an object");
	})(e, t), t.set(e, n);
}
function ie(e, t, n) {
	if (typeof e == "function" ? e === t : e.has(t)) return arguments.length < 3 ? t : n;
	throw TypeError("Private element is not present on this object");
}
function C(e, t) {
	return e.get(ie(e, t));
}
function ae(e, t, n) {
	return e.set(ie(e, t), n), n;
}
// node_modules/partysocket/dist/ws.js
globalThis.EventTarget && globalThis.Event || console.error("\n  PartySocket requires a global 'EventTarget' class to be available!\n  You can polyfill this global by adding this to your code before any partysocket imports: \n  \n  ```\n  import 'partysocket/event-target-polyfill';\n  ```\n  Please file an issue at https://github.com/partykit/partykit if you're still having trouble.\n");
var oe = class extends Event {
	message;
	error;
	constructor(e, t) {
		super("error", t), this.message = e.message, this.error = e;
	}
}, se = class extends Event {
	code;
	reason;
	wasClean = !0;
	constructor(e = 1e3, t = "", n) {
		super("close", n), this.code = e, this.reason = t;
	}
}, ce = {
	Event,
	ErrorEvent: oe,
	CloseEvent: se
}, r = typeof process < "u" && process.versions?.node !== void 0, ue = typeof navigator < "u" && navigator.product === "ReactNative", de = r || ue ? function(e) {
	return "data" in e ? new MessageEvent(e.type, e) : "code" in e || "reason" in e ? new se(e.code || 1999, e.reason || "unknown reason", e) : "error" in e ? new oe(e.error, e) : new Event(e.type, e);
} : function(e) {
	return new e.constructor(e.type, e);
}, fe = {
	maxReconnectionDelay: 1e4,
	minReconnectionDelay: 3e3,
	minUptime: 5e3,
	reconnectionDelayGrowFactor: 1.3,
	connectionTimeout: 4e3,
	maxRetries: 1e400,
	maxEnqueuedMessages: 1e400,
	startClosed: !1,
	debug: !1
}, pe = !1;
function me() {}
var he = class e extends EventTarget {
	_ws;
	_retryCount = -1;
	_uptimeTimeout;
	_connectTimeout;
	_shouldReconnect = !0;
	_connectLock = !1;
	_binaryType = "blob";
	_closeCalled = !1;
	_didWarnAboutClosedSend = !1;
	_messageQueue = [];
	_debugLogger = console.log.bind(console);
	_url;
	_protocols;
	_options;
	constructor(e, t, n = {}) {
		super(), this._url = e, this._protocols = t, this._options = n, this._options.startClosed && (this._shouldReconnect = !1), this._options.debugLogger && (this._debugLogger = this._options.debugLogger), this._connect();
	}
	static get CONNECTING() {
		return 0;
	}
	static get OPEN() {
		return 1;
	}
	static get CLOSING() {
		return 2;
	}
	static get CLOSED() {
		return 3;
	}
	get CONNECTING() {
		return e.CONNECTING;
	}
	get OPEN() {
		return e.OPEN;
	}
	get CLOSING() {
		return e.CLOSING;
	}
	get CLOSED() {
		return e.CLOSED;
	}
	get binaryType() {
		return this._ws ? this._ws.binaryType : this._binaryType;
	}
	set binaryType(e) {
		this._binaryType = e, this._ws && (this._ws.binaryType = e);
	}
	get retryCount() {
		return Math.max(this._retryCount, 0);
	}
	get bufferedAmount() {
		return this._messageQueue.reduce((e, t) => (typeof t == "string" ? e += t.length : t instanceof Blob ? e += t.size : e += t.byteLength, e), 0) + (this._ws ? this._ws.bufferedAmount : 0);
	}
	get extensions() {
		return this._ws ? this._ws.extensions : "";
	}
	get protocol() {
		return this._ws ? this._ws.protocol : "";
	}
	get readyState() {
		return this._closeCalled ? e.CLOSED : this._ws ? this._ws.readyState : this._options.startClosed ? e.CLOSED : e.CONNECTING;
	}
	get url() {
		return this._ws ? this._ws.url : "";
	}
	get shouldReconnect() {
		return this._shouldReconnect;
	}
	onclose = null;
	onerror = null;
	onmessage = null;
	onopen = null;
	close(e = 1e3, t) {
		this._closeCalled = !0, this._shouldReconnect = !1, this._clearTimeouts(), this._ws ? this._ws.readyState === this.CLOSED || this._ws.readyState === this.CLOSING ? this._debug("close: already closing or closed") : this._disconnect(e, t) : this._debug("close enqueued: no ws instance");
	}
	reconnect(e, t) {
		this._shouldReconnect = !0, this._closeCalled = !1, this._didWarnAboutClosedSend = !1, this._retryCount = -1, !this._ws || this._ws.readyState === this.CLOSED || this._ws.readyState === this.CLOSING || this._disconnect(e, t), this._connect();
	}
	send(e) {
		if (this._ws && this._ws.readyState === this.OPEN) return this._debug("send", e), this._ws.send(e), !0;
		this._closeCalled && !this._didWarnAboutClosedSend && (this._didWarnAboutClosedSend = !0, console.warn("ReconnectingWebSocket: send() was called after close(). The message has been buffered, but it will only be delivered if reconnect() is called on this socket. If this socket has been discarded, the message is lost — this usually means a stale socket reference is being used."));
		let { maxEnqueuedMessages: t = fe.maxEnqueuedMessages } = this._options;
		return this._messageQueue.length < t && (this._debug("enqueue", e), this._messageQueue.push(e)), !1;
	}
	drainQueuedMessages() {
		let e = this._messageQueue;
		return this._messageQueue = [], e;
	}
	_debug(...e) {
		this._options.debug && this._debugLogger("RWS>", ...e);
	}
	_getNextDelay() {
		let { reconnectionDelayGrowFactor: e = fe.reconnectionDelayGrowFactor, minReconnectionDelay: t = fe.minReconnectionDelay, maxReconnectionDelay: n = fe.maxReconnectionDelay } = this._options, r = 0;
		return this._retryCount > 0 && (r = t * e ** (this._retryCount - 1)) > n && (r = n), this._debug("next delay", r), r;
	}
	_wait() {
		return new Promise((e) => {
			setTimeout(e, this._getNextDelay());
		});
	}
	_getNextProtocols(e) {
		if (!e) return Promise.resolve(null);
		if (typeof e == "string" || Array.isArray(e)) return Promise.resolve(e);
		if (typeof e == "function") {
			let t = e();
			if (!t) return Promise.resolve(null);
			if (typeof t == "string" || Array.isArray(t)) return Promise.resolve(t);
			if (t.then) return t;
		}
		throw Error("Invalid protocols");
	}
	_getNextUrl(e) {
		if (typeof e == "string") return Promise.resolve(e);
		if (typeof e == "function") {
			let t = e();
			if (typeof t == "string") return Promise.resolve(t);
			if (t.then) return t;
		}
		throw Error("Invalid URL");
	}
	_connect() {
		if (this._connectLock || !this._shouldReconnect) return;
		this._connectLock = !0;
		let { maxRetries: e = fe.maxRetries, connectionTimeout: t = fe.connectionTimeout } = this._options;
		this._retryCount >= e ? (this._debug("max retries reached", this._retryCount, ">=", e), this._connectLock = !1) : (this._retryCount++, this._debug("connect", this._retryCount), this._removeListeners(), this._wait().then(() => Promise.all([this._getNextUrl(this._url), this._getNextProtocols(this._protocols || null)])).then(([e, n]) => {
			if (this._closeCalled) {
				this._connectLock = !1;
				return;
			}
			!this._options.WebSocket && typeof WebSocket > "u" && !pe && (console.error("‼️ No WebSocket implementation available. You should define options.WebSocket. \n\nFor example, if you're using node.js, run `npm install ws`, and then in your code:\n\nimport PartySocket from 'partysocket';\nimport WS from 'ws';\n\nconst partysocket = new PartySocket({\n  host: \"127.0.0.1:1999\",\n  room: \"test-room\",\n  WebSocket: WS\n});\n\n"), pe = !0);
			let r = this._options.WebSocket || WebSocket;
			this._debug("connect", {
				url: e,
				protocols: n
			}), this._ws = n ? new r(e, n) : new r(e), this._ws.binaryType = this._binaryType, this._connectLock = !1, this._addListeners(), this._connectTimeout = setTimeout(() => this._handleTimeout(), t);
		}).catch((e) => {
			this._connectLock = !1, this._handleError(new ce.ErrorEvent(Error(e.message), this));
		}));
	}
	_handleTimeout() {
		this._debug("timeout event"), this._handleError(new ce.ErrorEvent(Error("TIMEOUT"), this));
	}
	_disconnect(e = 1e3, t) {
		if (this._clearTimeouts(), this._ws) {
			this._removeListeners();
			try {
				(this._ws.readyState === this.OPEN || this._ws.readyState === this.CONNECTING) && this._ws.close(e, t), this._handleClose(new ce.CloseEvent(e, t, this));
			} catch {}
		}
	}
	_acceptOpen() {
		this._debug("accept open"), this._retryCount = 0;
	}
	_handleOpen = (e) => {
		this._debug("open event");
		let { minUptime: t = fe.minUptime } = this._options;
		clearTimeout(this._connectTimeout), this._uptimeTimeout = setTimeout(() => this._acceptOpen(), t), function(e, t) {
			if (!e) throw Error(t);
		}(this._ws, "WebSocket is not defined"), this._ws.binaryType = this._binaryType, this._messageQueue.forEach((e) => {
			this._ws?.send(e);
		}), this._messageQueue = [], this.onopen && this.onopen(e), this.dispatchEvent(de(e));
	};
	_handleMessage = (e) => {
		this._debug("message event"), this.onmessage && this.onmessage(e), this.dispatchEvent(de(e));
	};
	_handleError = (e) => {
		this._debug("error event", e.message), this._disconnect(void 0, e.message === "TIMEOUT" ? "timeout" : void 0), this.onerror && this.onerror(e), this._debug("exec error listeners"), this.dispatchEvent(de(e)), this._connect();
	};
	_handleClose = (e) => {
		this._debug("close event"), this._clearTimeouts(), this._options.shouldReconnectOnClose && !this._options.shouldReconnectOnClose(e) && (this._shouldReconnect = !1), this._shouldReconnect && this._connect(), this.onclose && this.onclose(e), this.dispatchEvent(de(e));
	};
	_removeListeners() {
		this._ws && (this._debug("removeListeners"), this._ws.removeEventListener("open", this._handleOpen), this._ws.removeEventListener("close", this._handleClose), this._ws.removeEventListener("message", this._handleMessage), this._ws.removeEventListener("error", this._handleError), this._ws.addEventListener("error", me));
	}
	_addListeners() {
		this._ws && (this._debug("addListeners"), this._ws.addEventListener("open", this._handleOpen), this._ws.addEventListener("close", this._handleClose), this._ws.addEventListener("message", this._handleMessage), this._ws.addEventListener("error", this._handleError));
	}
	_clearTimeouts() {
		clearTimeout(this._connectTimeout), clearTimeout(this._uptimeTimeout);
	}
}, 
// node_modules/partysocket/dist/index.js
ge = (e) => e[1] !== null && e[1] !== void 0;
function _e(e, t, n = {}) {
	let { host: r, path: i, protocol: a, room: o, party: s, basePath: c, prefix: l, query: u } = e, d = r.replace(/^(http|https|ws|wss):\/\//, "");
	if (d.endsWith("/") && (d = d.slice(0, -1)), i?.startsWith("/")) throw Error("path must not start with a slash");
	let f = s ?? "main", p = i ? `/${i}` : "", m = a || (d.startsWith("localhost:") || d.startsWith("127.0.0.1:") || d.startsWith("192.168.") || d.startsWith("10.") || d.startsWith("172.") && d.split(".")[1] >= "16" && d.split(".")[1] <= "31" || d.startsWith("[::ffff:7f00:1]:") ? t : `${t}s`), h = `${m}://${d}/${c || `${l || "parties"}/${f}/${o}`}${p}`, g = (e = {}) => `${h}?${new URLSearchParams([...Object.entries(n), ...Object.entries(e).filter(ge)])}`, _ = typeof u == "function" ? async () => g(await u()) : g(u);
	return {
		host: d,
		path: p,
		room: o,
		name: f,
		protocol: m,
		partyUrl: h,
		urlProvider: _
	};
}
var ve = class extends he {
	_pk;
	_pkurl;
	name;
	room;
	host;
	path;
	basePath;
	constructor(e) {
		let t = ye(e);
		if (super(t.urlProvider, t.protocols, t.socketOptions), this.partySocketOptions = e, this.setWSProperties(t), !e.startClosed && !this.room && !this.basePath) throw this.close(), Error("Either room or basePath must be provided to connect. Use startClosed: true to create a socket and set them via updateProperties before calling reconnect().");
		e.disableNameValidation || (e.party?.includes("/") && console.warn(`PartySocket: party name "${e.party}" contains forward slash which may cause routing issues. Consider using a name without forward slashes or set disableNameValidation: true to bypass this warning.`), e.room?.includes("/") && console.warn(`PartySocket: room name "${e.room}" contains forward slash which may cause routing issues. Consider using a name without forward slashes or set disableNameValidation: true to bypass this warning.`));
	}
	updateProperties(e) {
		let t = ye({
			...this.partySocketOptions,
			...e,
			host: e.host ?? this.host,
			room: e.room ?? this.room,
			path: e.path ?? this.path,
			basePath: e.basePath ?? this.basePath
		});
		this._url = t.urlProvider, this._protocols = t.protocols, this._options = t.socketOptions, this.setWSProperties(t);
	}
	setWSProperties(e) {
		let { _pk: t, _pkurl: n, name: r, room: i, host: a, path: o, basePath: s } = e;
		this._pk = t, this._pkurl = n, this.name = r, this.room = i, this.host = a, this.path = o, this.basePath = s;
	}
	reconnect(e, t) {
		if (!this.host) throw Error("The host must be set before connecting, use `updateProperties` method to set it or pass it to the constructor.");
		if (!this.room && !this.basePath) throw Error("The room (or basePath) must be set before connecting, use `updateProperties` method to set it or pass it to the constructor.");
		super.reconnect(e, t);
	}
	get id() {
		return this._pk;
	}
	get roomUrl() {
		return this._pkurl;
	}
	static async fetch(e, t) {
		let n = _e(e, "http"), r = typeof n.urlProvider == "string" ? n.urlProvider : await n.urlProvider();
		return (e.fetch ?? fetch)(r, t);
	}
};
function ye(e) {
	let { id: t, host: n, path: r, party: i, room: a, protocol: o, query: s, protocols: c, ...l } = e, u = t || function() {
		if (crypto?.randomUUID) return crypto.randomUUID();
		let e = Date.now(), t = performance?.now && performance.now() * 1e3 || 0;
		return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function(n) {
			let r = Math.random() * 16;
			return e > 0 ? (r = (e + r) % 16 | 0, e = Math.floor(e / 16)) : (r = (t + r) % 16 | 0, t = Math.floor(t / 16)), (n === "x" ? r : r & 3 | 8).toString(16);
		});
	}(), d = _e(e, "ws", { _pk: u });
	return {
		_pk: u,
		_pkurl: d.partyUrl,
		name: d.name,
		room: d.room,
		host: d.host,
		path: d.path,
		basePath: e.basePath,
		protocols: c,
		socketOptions: l,
		urlProvider: d.urlProvider
	};
}
// node_modules/capnweb/dist/index.js
var be = Symbol("workers-module");
Symbol.dispose || (Symbol.dispose = Symbol.for("dispose")), Symbol.asyncDispose || (Symbol.asyncDispose = Symbol.for("asyncDispose")), Promise.withResolvers || (Promise.withResolvers = function() {
	let e, t;
	return {
		promise: new Promise((n, r) => {
			e = n, t = r;
		}),
		resolve: e,
		reject: t
	};
});
var xe = globalThis[be], Se = xe ? xe.RpcTarget : class {}, Ce = (async function() {}).constructor, we = typeof Buffer < "u" ? Buffer.prototype : void 0;
function w(e) {
	switch (typeof e) {
		case "boolean":
		case "number":
		case "string": return "primitive";
		case "undefined": return "undefined";
		case "object":
		case "function": break;
		case "bigint": return "bigint";
		default: return "unsupported";
	}
	if (e === null) return "primitive";
	let t = Object.getPrototypeOf(e);
	switch (t) {
		case Object.prototype: return "object";
		case Function.prototype:
		case Ce.prototype: return "function";
		case Array.prototype: return "array";
		case Date.prototype: return "date";
		case Uint8Array.prototype:
		case we:
		case ArrayBuffer.prototype:
		case DataView.prototype:
		case Int8Array.prototype:
		case Uint8ClampedArray.prototype:
		case Int16Array.prototype:
		case Uint16Array.prototype:
		case Int32Array.prototype:
		case Uint32Array.prototype:
		case BigInt64Array.prototype:
		case BigUint64Array.prototype:
		case Float32Array.prototype:
		case Float64Array.prototype: return "bytes";
		case WritableStream.prototype: return "writable";
		case ReadableStream.prototype: return "readable";
		case URL.prototype: return "url";
		case Headers.prototype: return "headers";
		case Request.prototype: return "request";
		case Response.prototype: return "response";
		case Blob.prototype: return "blob";
		case at.prototype: return "stub";
		case k.prototype: return "rpc-promise";
		default:
			if (xe) {
				if (t == xe.RpcStub.prototype || e instanceof xe.ServiceStub) return "rpc-target";
				if (t == xe.RpcPromise.prototype || t == xe.RpcProperty.prototype) return "rpc-thenable";
			}
			return e instanceof Se ? "rpc-target" : e instanceof Error ? "error" : "unsupported";
	}
}
function T() {
	throw Error("RPC map() implementation was not loaded.");
}
var Te = {
	applyMap: T,
	sendMap: T
};
function Ee() {
	throw Error("Stream implementation was not loaded.");
}
var et = {
	createWritableStreamHook: Ee,
	createWritableStreamFromHook: Ee,
	createReadableStreamHook: Ee
}, tt = class {
	stream(e, t) {
		let n = this.call(e, t), r, i;
		try {
			r = n.pull();
		} catch (e) {
			throw n.dispose(), e;
		}
		return r instanceof Promise ? i = r.then((e) => {
			e.dispose();
		}) : (r.dispose(), i = Promise.resolve()), { promise: i };
	}
}, E = class extends tt {
	error;
	constructor(e) {
		super(), this.error = e;
	}
	call(e, t) {
		return t.dispose(), this;
	}
	map(e, t, n) {
		for (let e of t) e.dispose();
		return this;
	}
	get(e) {
		return this;
	}
	dup() {
		return this;
	}
	pull() {
		return Promise.reject(this.error);
	}
	ignoreUnhandledRejections() {}
	dispose() {}
	onBroken(e) {
		try {
			e(this.error);
		} catch (e) {
			Promise.resolve(e);
		}
	}
}, D = new E(/* @__PURE__ */ Error("Attempted to use RPC stub after it has been disposed.")), nt = (e, t, n) => e.call(t, n);
function rt(e, t) {
	let n = nt;
	nt = e;
	try {
		return t();
	} finally {
		nt = n;
	}
}
var O = Symbol("realStub"), it = {
	apply(e, t, n) {
		let r = e.raw;
		return new k(nt(r.hook, r.pathIfPromise || [], A.fromAppParams(n)), []);
	},
	get(e, t, n) {
		let r = e.raw;
		if (t === O) return r;
		if (t in k.prototype) return r[t];
		if (typeof t == "string") return new k(r.hook, r.pathIfPromise ? [...r.pathIfPromise, t] : [t]);
		if (t === Symbol.dispose && (!r.pathIfPromise || r.pathIfPromise.length == 0)) return () => {
			r.hook.dispose(), r.hook = D;
		};
	},
	has(e, t) {
		let n = e.raw;
		return t === O ? !0 : t in k.prototype ? t in n : typeof t == "string" || t === Symbol.dispose && (!n.pathIfPromise || n.pathIfPromise.length == 0);
	},
	construct(e, t) {
		throw Error("An RPC stub cannot be used as a constructor.");
	},
	defineProperty(e, t, n) {
		throw Error("Can't define properties on RPC stubs.");
	},
	deleteProperty(e, t) {
		throw Error("Can't delete properties on RPC stubs.");
	},
	getOwnPropertyDescriptor(e, t) {},
	getPrototypeOf(e) {
		return Object.getPrototypeOf(e.raw);
	},
	isExtensible(e) {
		return !1;
	},
	ownKeys(e) {
		return [];
	},
	preventExtensions(e) {
		return !0;
	},
	set(e, t, n, r) {
		throw Error("Can't assign properties on RPC stubs.");
	},
	setPrototypeOf(e, t) {
		throw Error("Can't override prototype of RPC stubs.");
	}
}, at = class e extends Se {
	constructor(e, t) {
		if (super(), !(e instanceof tt)) {
			let n = e;
			if (e = n instanceof Se || n instanceof Function ? ht.create(n, void 0) : new j(A.fromAppReturn(n)), t) throw TypeError("RpcStub constructor expected one argument, received two.");
		}
		this.hook = e, this.pathIfPromise = t;
		let n = () => {};
		return n.raw = this, new Proxy(n, it);
	}
	hook;
	pathIfPromise;
	dup() {
		let t = this[O];
		return t.pathIfPromise ? new e(t.hook.get(t.pathIfPromise)) : new e(t.hook.dup());
	}
	onRpcBroken(e) {
		this[O].hook.onBroken(e);
	}
	map(e) {
		let { hook: t, pathIfPromise: n } = this[O];
		return Te.sendMap(t, n || [], e);
	}
	toString() {
		return "[object RpcStub]";
	}
}, k = class extends at {
	constructor(e, t) {
		if (e instanceof tt) super(e, t ?? []);
		else {
			if (t !== void 0) throw TypeError("RpcPromise constructor expected one argument, received two.");
			let n = w(e);
			if (n === "rpc-promise") {
				let t = ut(e);
				if (t.pathIfPromise.length > 0) super(t.hook, t.pathIfPromise);
				else {
					let e = t.hook;
					t.hook = D, super(e, []);
				}
			} else if (n === "rpc-thenable") super(ht.create(e, void 0), []);
			else {
				let t = new M(Promise.resolve(e).then((e) => new j(A.fromAppReturn(e))));
				t.ignoreUnhandledRejections(), super(t, []);
			}
		}
	}
	then(e, t) {
		return dt(this).then(...arguments);
	}
	catch(e) {
		return dt(this).catch(...arguments);
	}
	finally(e) {
		return dt(this).finally(...arguments);
	}
	toString() {
		return "[object RpcPromise]";
	}
};
function ot(e) {
	let { hook: t, pathIfPromise: n } = e[O];
	return n && n.length > 0 ? t.get(n) : t;
}
function st(e) {
	let { hook: t, pathIfPromise: n } = e[O];
	return n ? t.get(n) : t.dup();
}
function ct(e) {
	let { hook: t, pathIfPromise: n } = e[O];
	if (!(n && n.length > 0)) return t;
}
function lt(e) {
	return e[O].hook;
}
function ut(e) {
	return e[O];
}
async function dt(e) {
	let { hook: t, pathIfPromise: n } = e[O];
	return n.length > 0 && (t = t.get(n)), (await t.pull()).deliverResolve();
}
var A = class e {
	value;
	source;
	hooks;
	promises;
	static fromAppParams(t) {
		return new e(t, "params");
	}
	static fromAppReturn(t) {
		return new e(t, "return");
	}
	static fromArray(t) {
		let n = [], r = [], i = [];
		for (let e of t) {
			e.ensureDeepCopied();
			for (let t of e.hooks) n.push(t);
			for (let t of e.promises) t.parent === e && (t = {
				parent: i,
				property: i.length,
				promise: t.promise
			}), r.push(t);
			i.push(e.value);
		}
		return new e(i, "owned", n, r);
	}
	static forEvaluate(t, n) {
		return new e(null, "owned", t, n);
	}
	static deepCopyFrom(t, n, r) {
		let i = new e(null, "owned", [], []);
		return i.value = i.deepCopy(t, n, "value", i, !0, r), i;
	}
	constructor(e, t, n, r) {
		this.value = e, this.source = t, this.hooks = n, this.promises = r;
	}
	rpcTargets;
	getHookForRpcTarget(e, t, n = !0) {
		if (this.source === "params") {
			if (n) {
				let t = e;
				typeof t.dup == "function" && (e = t.dup());
			}
			return ht.create(e, t);
		}
		if (this.source === "return") {
			let r = this.rpcTargets?.get(e);
			return r ? n ? r.dup() : (this.rpcTargets?.delete(e), r) : (r = ht.create(e, t), n ? (this.rpcTargets ||= /* @__PURE__ */ new Map(), this.rpcTargets.set(e, r), r.dup()) : r);
		}
		throw Error("owned payload shouldn't contain raw RpcTargets");
	}
	getHookForWritableStream(e, t, n = !0) {
		if (this.source === "params") return et.createWritableStreamHook(e);
		if (this.source === "return") {
			let t = this.rpcTargets?.get(e);
			return t ? n ? t.dup() : (this.rpcTargets?.delete(e), t) : (t = et.createWritableStreamHook(e), n ? (this.rpcTargets ||= /* @__PURE__ */ new Map(), this.rpcTargets.set(e, t), t.dup()) : t);
		}
		throw Error("owned payload shouldn't contain raw WritableStreams");
	}
	getHookForReadableStream(e, t, n = !0) {
		if (this.source === "params") return et.createReadableStreamHook(e);
		if (this.source === "return") {
			let t = this.rpcTargets?.get(e);
			return t ? n ? t.dup() : (this.rpcTargets?.delete(e), t) : (t = et.createReadableStreamHook(e), n ? (this.rpcTargets ||= /* @__PURE__ */ new Map(), this.rpcTargets.set(e, t), t.dup()) : t);
		}
		throw Error("owned payload shouldn't contain raw ReadableStreams");
	}
	deepCopy(e, t, n, r, i, a) {
		switch (w(e)) {
			case "unsupported":
			case "primitive":
			case "bigint":
			case "date":
			case "bytes":
			case "blob":
			case "url":
			case "error":
			case "undefined": return e;
			case "array": {
				let t = e.length, n = Array(t);
				for (let r = 0; r < t; r++) n[r] = this.deepCopy(e[r], e, r, n, i, a);
				return n;
			}
			case "object": {
				let t = {};
				for (let n in e) t[n] = this.deepCopy(e[n], e, n, t, i, a);
				return t;
			}
			case "stub":
			case "rpc-promise": {
				let t;
				if (t = i ? st(e) : ot(e), e instanceof k) {
					let e = new k(t, []);
					return this.promises.push({
						parent: r,
						property: n,
						promise: e
					}), e;
				}
				return this.hooks.push(t), new at(t);
			}
			case "function":
			case "rpc-target": {
				let n;
				return n = a ? a.getHookForRpcTarget(e, t, i) : ht.create(e, t), this.hooks.push(n), new at(n);
			}
			case "rpc-thenable": {
				let o;
				return o = new k(a ? a.getHookForRpcTarget(e, t, i) : ht.create(e, t), []), this.promises.push({
					parent: r,
					property: n,
					promise: o
				}), o;
			}
			case "writable": {
				let n;
				return n = a ? a.getHookForWritableStream(e, t, i) : et.createWritableStreamHook(e), this.hooks.push(n), e;
			}
			case "readable": {
				let n;
				return n = a ? a.getHookForReadableStream(e, t, i) : et.createReadableStreamHook(e), this.hooks.push(n), e;
			}
			case "headers": return new Headers(e);
			case "request": return e.body && this.deepCopy(e.body, e, "body", e, i, a), new Request(e);
			case "response": return e.body && this.deepCopy(e.body, e, "body", e, i, a), new Response(e.body, e);
			default: throw Error("unreachable");
		}
	}
	ensureDeepCopied() {
		if (this.source !== "owned") {
			let e = this.source === "params";
			this.hooks = [], this.promises = [];
			try {
				this.value = this.deepCopy(this.value, void 0, "value", this, e, this);
			} catch (e) {
				throw this.hooks = void 0, this.promises = void 0, e;
			}
			if (this.source = "owned", this.rpcTargets && this.rpcTargets.size > 0) throw Error("Not all rpcTargets were accounted for in deep-copy?");
			this.rpcTargets = void 0;
		}
	}
	deliverTo(t, n, r) {
		if (this.ensureDeepCopied(), this.value instanceof k) e.deliverRpcPromiseTo(this.value, t, n, r);
		else {
			t[n] = this.value;
			for (let t of this.promises) e.deliverRpcPromiseTo(t.promise, t.parent, t.property, r);
		}
	}
	static deliverRpcPromiseTo(t, n, r, i) {
		let a = ct(t);
		if (!a) throw Error("property promises should have been resolved earlier");
		let o = a.pull();
		o instanceof e ? o.deliverTo(n, r, i) : i.push(o.then((e) => {
			let t = [];
			if (e.deliverTo(n, r, t), t.length > 0) return Promise.all(t);
		}));
	}
	async deliverCall(t, n) {
		try {
			let r = [];
			this.deliverTo(this, "value", r), r.length > 0 && await Promise.all(r);
			let i = Function.prototype.apply.call(t, n, this.value);
			return i instanceof k ? e.fromAppReturn(i) : e.fromAppReturn(await i);
		} finally {
			this.dispose();
		}
	}
	async deliverStreamWrite(t) {
		try {
			let n = [];
			this.deliverTo(this, "value", n), n.length > 0 && await Promise.all(n);
			let r = this.value[0];
			return (this.hooks.length > 0 || this.promises.length > 0) && r instanceof Object ? (Symbol.dispose in r || Object.defineProperty(r, Symbol.dispose, {
				value: () => this.dispose(),
				writable: !0,
				enumerable: !1,
				configurable: !0
			}), await t.write(r)) : (await t.write(r), this.dispose()), e.fromAppReturn(void 0);
		} catch (e) {
			throw this.dispose(), e;
		}
	}
	async deliverResolve() {
		try {
			let e = [];
			this.deliverTo(this, "value", e), e.length > 0 && await Promise.all(e);
			let t = this.value;
			return t instanceof Object && (Symbol.dispose in t || Object.defineProperty(t, Symbol.dispose, {
				value: () => this.dispose(),
				writable: !0,
				enumerable: !1,
				configurable: !0
			})), t;
		} catch (e) {
			throw this.dispose(), e;
		}
	}
	dispose() {
		if (this.source === "owned") this.hooks.forEach((e) => e.dispose()), this.promises.forEach((e) => e.promise[Symbol.dispose]());
		else if (this.source === "return" && (this.disposeImpl(this.value, void 0), this.rpcTargets && this.rpcTargets.size > 0)) throw Error("Not all rpcTargets were accounted for in disposeImpl()?");
		this.source = "owned", this.hooks = [], this.promises = [];
	}
	disposeImpl(e, t) {
		switch (w(e)) {
			case "unsupported":
			case "primitive":
			case "bigint":
			case "bytes":
			case "blob":
			case "date":
			case "url":
			case "error":
			case "undefined": return;
			case "array": {
				let t = e.length;
				for (let n = 0; n < t; n++) this.disposeImpl(e[n], e);
				return;
			}
			case "object":
				for (let t in e) this.disposeImpl(e[t], e);
				return;
			case "stub":
			case "rpc-promise": {
				let t = ct(e);
				t && t.dispose();
				return;
			}
			case "function":
			case "rpc-target": {
				let t = this.rpcTargets?.get(e);
				t ? (t.dispose(), this.rpcTargets.delete(e)) : mt(e);
				return;
			}
			case "rpc-thenable":
			case "headers": return;
			case "request":
			case "response":
				e.body && this.disposeImpl(e.body, e);
				return;
			case "writable": {
				let t = this.rpcTargets?.get(e);
				t ? this.rpcTargets.delete(e) : t = et.createWritableStreamHook(e), t.dispose();
				return;
			}
			case "readable": {
				let t = this.rpcTargets?.get(e);
				t ? this.rpcTargets.delete(e) : t = et.createReadableStreamHook(e), t.dispose();
			}
		}
	}
	ignoreUnhandledRejections() {
		this.hooks ? (this.hooks.forEach((e) => {
			e.ignoreUnhandledRejections();
		}), this.promises.forEach((e) => lt(e.promise).ignoreUnhandledRejections())) : this.ignoreUnhandledRejectionsImpl(this.value);
	}
	ignoreUnhandledRejectionsImpl(e) {
		switch (w(e)) {
			case "unsupported":
			case "primitive":
			case "bigint":
			case "bytes":
			case "blob":
			case "date":
			case "error":
			case "undefined":
			case "function":
			case "rpc-target":
			case "writable":
			case "readable":
			case "url":
			case "headers":
			case "request":
			case "response": return;
			case "array": {
				let t = e.length;
				for (let n = 0; n < t; n++) this.ignoreUnhandledRejectionsImpl(e[n]);
				return;
			}
			case "object":
				for (let t in e) this.ignoreUnhandledRejectionsImpl(e[t]);
				return;
			case "stub":
			case "rpc-promise":
				lt(e).ignoreUnhandledRejections();
				return;
			case "rpc-thenable": e.then((e) => {}, (e) => {});
		}
	}
};
function ft(e, t, n, r) {
	for (let i = 0; i < n.length; i++) {
		t = e;
		let a = n[i];
		if (a in Object.prototype) e = void 0;
		else switch (w(e)) {
			case "object":
			case "function":
				e = Object.hasOwn(e, a) ? e[a] : void 0;
				break;
			case "array":
				e = Number.isInteger(a) && a >= 0 ? e[a] : void 0;
				break;
			case "rpc-target":
			case "rpc-thenable":
				if (Object.hasOwn(e, a)) throw TypeError(`Attempted to access property '${a}', which is an instance property of the RpcTarget. To avoid leaking private internals, instance properties cannot be accessed over RPC. If you want to make this property available over RPC, define it as a method or getter on the class, instead of an instance property.`);
				e = e[a], r = null;
				break;
			case "stub":
			case "rpc-promise": {
				let { hook: t, pathIfPromise: r } = ut(e);
				return {
					hook: t,
					remainingPath: r ? r.concat(n.slice(i)) : n.slice(i)
				};
			}
			case "writable":
			case "readable":
			case "primitive":
			case "bigint":
			case "bytes":
			case "blob":
			case "date":
			case "error":
			case "url":
			case "headers":
			case "request":
			case "response":
				e = void 0;
				break;
			case "undefined":
				e = e[a];
				break;
			case "unsupported":
				if (i === 0) throw TypeError("RPC stub points at a non-serializable type.");
				{
					let e = n.slice(0, i).join("."), t = n.slice(0, i).join(".");
					throw TypeError(`'${e}' is not a serializable type, so property ${t} cannot be accessed.`);
				}
			default: throw TypeError("unreachable");
		}
	}
	if (e instanceof k) {
		let { hook: t, pathIfPromise: n } = ut(e);
		return {
			hook: t,
			remainingPath: n || []
		};
	}
	return {
		value: e,
		parent: t,
		owner: r
	};
}
var pt = class extends tt {
	call(e, t) {
		let n;
		try {
			let { value: t, owner: r } = this.getValue();
			n = ft(t, void 0, e, r);
		} catch (e) {
			return t.dispose(), new E(e);
		}
		return n.hook ? n.hook.call(n.remainingPath, t) : typeof n.value == "function" ? new M(t.deliverCall(n.value, n.parent).then((e) => new j(e))) : (t.dispose(), new E(/* @__PURE__ */ TypeError(`'${e.join(".")}' is not a function.`)));
	}
	map(e, t, n) {
		try {
			let r;
			try {
				let { value: t, owner: n } = this.getValue();
				r = ft(t, void 0, e, n);
			} catch (e) {
				for (let e of t) e.dispose();
				throw e;
			}
			return r.hook ? r.hook.map(r.remainingPath, t, n) : Te.applyMap(r.value, r.parent, r.owner, t, n);
		} catch (e) {
			return new E(e);
		}
	}
	get(e) {
		try {
			let { value: t, owner: n } = this.getValue();
			if (e.length === 0 && n === null) {
				if (t instanceof Object && "then" in t) return this.dup();
				throw Error("Can't dup an RpcTarget stub as a promise.");
			}
			let r = ft(t, void 0, e, n);
			return r.hook ? r.hook.get(r.remainingPath) : new j(A.deepCopyFrom(r.value, r.parent, r.owner));
		} catch (e) {
			return new E(e);
		}
	}
}, j = class e extends pt {
	constructor(e) {
		super(), this.payload = e;
	}
	payload;
	getPayload() {
		if (this.payload) return this.payload;
		throw Error("Attempted to use an RPC StubHook after it was disposed.");
	}
	getValue() {
		let e = this.getPayload();
		return {
			value: e.value,
			owner: e
		};
	}
	dup() {
		let t = this.getPayload();
		return new e(A.deepCopyFrom(t.value, void 0, t));
	}
	pull() {
		return this.getPayload();
	}
	ignoreUnhandledRejections() {
		this.payload && this.payload.ignoreUnhandledRejections();
	}
	dispose() {
		this.payload &&= (this.payload.dispose(), void 0);
	}
	onBroken(e) {
		this.payload && this.payload.value instanceof at && this.payload.value.onRpcBroken(e);
	}
};
function mt(e) {
	if (Symbol.dispose in e) try {
		e[Symbol.dispose]();
	} catch (e) {
		Promise.reject(e);
	}
}
var ht = class e extends pt {
	static create(t, n) {
		return typeof t != "function" && (n = void 0), new e(t, n);
	}
	constructor(e, t, n) {
		super(), this.target = e, this.parent = t, n ? n.refcount && (this.refcount = n.refcount, ++this.refcount.count) : Symbol.dispose in e && (this.refcount = { count: 1 });
	}
	target;
	parent;
	refcount;
	getTarget() {
		if (this.target) return this.target;
		throw Error("Attempted to use an RPC StubHook after it was disposed.");
	}
	getValue() {
		return {
			value: this.getTarget(),
			owner: null
		};
	}
	dup() {
		return new e(this.getTarget(), this.parent, this);
	}
	pull() {
		let e = this.getTarget();
		return "then" in e ? Promise.resolve(e).then((e) => A.fromAppReturn(e)) : Promise.reject(/* @__PURE__ */ Error("Tried to resolve a non-promise stub."));
	}
	ignoreUnhandledRejections() {}
	dispose() {
		this.target &&= (this.refcount && --this.refcount.count == 0 && mt(this.target), void 0);
	}
	onBroken(e) {
		let t = this.target;
		t && "then" in t && Promise.resolve(t).then(() => {}, e);
	}
}, M = class e extends tt {
	promise;
	resolution;
	constructor(e) {
		super(), this.promise = e.then((e) => (this.resolution = e, e));
	}
	call(t, n) {
		return n.ensureDeepCopied(), new e(this.promise.then((e) => e.call(t, n), (e) => {
			throw n.dispose(), e;
		}));
	}
	stream(e, t) {
		return t.ensureDeepCopied(), { promise: this.promise.then((n) => n.stream(e, t).promise, (e) => {
			throw t.dispose(), e;
		}) };
	}
	map(t, n, r) {
		return new e(this.promise.then((e) => e.map(t, n, r), (e) => {
			for (let e of n) e.dispose();
			throw e;
		}));
	}
	get(t) {
		return new e(this.promise.then((e) => e.get(t)));
	}
	dup() {
		return this.resolution ? this.resolution.dup() : new e(this.promise.then((e) => e.dup()));
	}
	pull() {
		return this.resolution ? this.resolution.pull() : this.promise.then((e) => e.pull());
	}
	ignoreUnhandledRejections() {
		this.resolution ? this.resolution.ignoreUnhandledRejections() : this.promise.then((e) => {
			e.ignoreUnhandledRejections();
		}, (e) => {});
	}
	dispose() {
		this.promise.then((e) => e.dispose(), () => {});
	}
	onBroken(e) {
		this.resolution ? this.resolution.onBroken(e) : this.promise.then((t) => {
			t.onBroken(e);
		}, e);
	}
}, gt = {
	maxBigIntDigits: 16384,
	maxDepth: 256,
	maxMessageSize: 33554432
}, _t = new Uint8Array(new Uint16Array([1]).buffer)[0] === 1, vt = [
	"ArrayBuffer",
	"DataView",
	"Int8Array",
	"Uint8Array",
	"Uint8ClampedArray",
	"Int16Array",
	"Uint16Array",
	"Int32Array",
	"Uint32Array",
	"BigInt64Array",
	"BigUint64Array",
	"Float32Array",
	"Float64Array"
];
function yt(e) {
	return vt.includes(e);
}
var bt = {
	ArrayBuffer: void 0,
	DataView: void 0,
	Int8Array: void 0,
	Uint8Array: void 0,
	Uint8ClampedArray: void 0,
	Int16Array: 2,
	Uint16Array: 2,
	Int32Array: 4,
	Uint32Array: 4,
	BigInt64Array: 8,
	BigUint64Array: 8,
	Float32Array: 4,
	Float64Array: 8
}, xt = {
	ArrayBuffer: ArrayBuffer.prototype,
	DataView: DataView.prototype,
	Int8Array: Int8Array.prototype,
	Uint8ClampedArray: Uint8ClampedArray.prototype,
	Int16Array: Int16Array.prototype,
	Uint16Array: Uint16Array.prototype,
	Int32Array: Int32Array.prototype,
	Uint32Array: Uint32Array.prototype,
	BigInt64Array: BigInt64Array.prototype,
	BigUint64Array: BigUint64Array.prototype,
	Float32Array: Float32Array.prototype,
	Float64Array: Float64Array.prototype
}, St = /* @__PURE__ */ new Map();
for (let e of Object.keys(xt)) St.set(xt[e], e);
function Ct(e, t) {
	if (t !== 2 && t !== 4 && t !== 8) throw RangeError(`Unsupported element size: ${t}`);
	let n = new DataView(e.buffer, e.byteOffset, e.byteLength);
	for (let r = 0; r < e.byteLength; r += t) switch (t) {
		case 2:
			n.setUint16(r, n.getUint16(r, !1), !0);
			break;
		case 4:
			n.setUint32(r, n.getUint32(r, !1), !0);
			break;
		case 8: n.setBigUint64(r, n.getBigUint64(r, !1), !0);
	}
}
var wt = new class {
	exportStub(e) {
		throw Error("Cannot serialize RPC stubs without an RPC session.");
	}
	exportPromise(e) {
		throw Error("Cannot serialize RPC stubs without an RPC session.");
	}
	getImport(e) {}
	unexport(e) {}
	createPipe(e) {
		throw Error("Cannot create pipes without an RPC session.");
	}
	onSendError(e) {}
}();
async function Tt(e, t) {
	let n = await new Response(e).blob();
	return n.type === t ? n : n.slice(0, n.size, t);
}
var N = {
	__proto__: null,
	Error,
	EvalError,
	RangeError,
	ReferenceError,
	SyntaxError,
	TypeError,
	URIError,
	AggregateError
}, P = class e {
	exporter;
	source;
	encodingLevel;
	constructor(e, t, n) {
		this.exporter = e, this.source = t, this.encodingLevel = n;
	}
	static devaluate(t, n, r = wt, i, a = "string") {
		let o = new e(r, i, a);
		try {
			return o.devaluateImpl(t, n, 0);
		} catch (e) {
			if (o.exports) try {
				r.unexport(o.exports);
			} catch {}
			throw e;
		}
	}
	exports;
	devaluateImpl(e, t, n) {
		if (n >= 256) throw Error("Serialization exceeded maximum allowed depth. (Does the message contain cycles?)");
		switch (w(e)) {
			case "unsupported": {
				let t;
				try {
					t = `Cannot serialize value: ${e}`;
				} catch {
					t = "Cannot serialize value: (couldn't stringify value)";
				}
				throw TypeError(t);
			}
			case "primitive": return typeof e == "number" && !isFinite(e) ? this.encodingLevel === "structuredClonable" ? e : e === 1e400 ? ["inf"] : e === -1e400 ? ["-inf"] : ["nan"] : e;
			case "object": {
				let t = {};
				for (let r in e) t[r] = this.devaluateImpl(e[r], e, n + 1);
				return t;
			}
			case "array": {
				let t = e.length, r = Array(t);
				for (let i = 0; i < t; i++) r[i] = this.devaluateImpl(e[i], e, n + 1);
				return [r];
			}
			case "bigint": return this.encodingLevel === "structuredClonable" ? e : ["bigint", e.toString()];
			case "date": {
				if (this.encodingLevel === "structuredClonable") return e;
				let t = e.getTime();
				return ["date", Number.isNaN(t) ? null : t];
			}
			case "bytes": {
				let t = St.get(Object.getPrototypeOf(e)), n, r;
				if (t === "ArrayBuffer") n = new Uint8Array(e);
				else if (t === void 0) n = e;
				else {
					n = new Uint8Array(e.buffer, e.byteOffset, e.byteLength);
					let r = bt[t];
					!_t && r && (n = n.slice(), Ct(n, r));
				}
				if (this.encodingLevel === "structuredClonable" || this.encodingLevel === "jsonCompatibleWithBytes") return t === void 0 ? ["bytes", n] : [
					"bytes",
					n,
					t
				];
				if (n.toBase64) r = n.toBase64({ omitPadding: !0 });
				else if (typeof Buffer < "u") r = (n instanceof Buffer ? n : Buffer.from(n.buffer, n.byteOffset, n.byteLength)).toString("base64");
				else {
					let e = "";
					for (let t = 0; t < n.length; t++) e += String.fromCharCode(n[t]);
					r = btoa(e);
				}
				return r = r.replace(/=+$/, ""), t === void 0 ? ["bytes", r] : [
					"bytes",
					r,
					t
				];
			}
			case "url": return ["url", e.href];
			case "headers": return ["headers", [...e]];
			case "request": {
				let t = {};
				e.method !== "GET" && (t.method = e.method);
				let r = [...e.headers];
				if (r.length > 0 && (t.headers = r), e.body) t.body = this.devaluateImpl(e.body, e, n + 1), t.duplex = e.duplex || "half";
				else if (e.body === void 0 && ![
					"GET",
					"HEAD",
					"OPTIONS",
					"TRACE",
					"DELETE"
				].includes(e.method)) {
					let n = e.arrayBuffer(), r = new ReadableStream({ async start(e) {
						try {
							e.enqueue(new Uint8Array(await n)), e.close();
						} catch (t) {
							e.error(t);
						}
					} }), i = et.createReadableStreamHook(r);
					t.body = ["readable", this.exporter.createPipe(r, i)], t.duplex = e.duplex || "half";
				}
				return e.cache && e.cache !== "default" && (t.cache = e.cache), e.redirect !== "follow" && (t.redirect = e.redirect), e.integrity && (t.integrity = e.integrity), e.mode && e.mode !== "cors" && (t.mode = e.mode), e.credentials && e.credentials !== "same-origin" && (t.credentials = e.credentials), e.referrer && e.referrer !== "about:client" && (t.referrer = e.referrer), e.referrerPolicy && (t.referrerPolicy = e.referrerPolicy), e.keepalive && (t.keepalive = e.keepalive), e.cf && (t.cf = e.cf), e.encodeResponseBody && e.encodeResponseBody !== "automatic" && (t.encodeResponseBody = e.encodeResponseBody), [
					"request",
					e.url,
					t
				];
			}
			case "response": {
				let t = this.devaluateImpl(e.body, e, n + 1), r = {};
				e.status !== 200 && (r.status = e.status), e.statusText && (r.statusText = e.statusText);
				let i = [...e.headers];
				if (i.length > 0 && (r.headers = i), e.cf && (r.cf = e.cf), e.encodeBody && e.encodeBody !== "automatic" && (r.encodeBody = e.encodeBody), e.webSocket) throw TypeError("Can't serialize a Response containing a webSocket.");
				return [
					"response",
					t,
					r
				];
			}
			case "blob": {
				let t = e.stream(), n = et.createReadableStreamHook(t), r = this.exporter.createPipe(t, n);
				return [
					"blob",
					e.type,
					["readable", r]
				];
			}
			case "error": {
				let t = e, r = this.exporter.onSendError(t);
				r && (t = r);
				let i = t, a, o = (e, r) => {
					let i = this.exports?.length ?? 0;
					try {
						let i = this.devaluateImpl(r, t, n + 1);
						a ||= {}, a[e] = i;
					} catch {
						if (this.exports && this.exports.length > i) {
							let e = this.exports.splice(i);
							try {
								this.exporter.unexport(e);
							} catch {}
						}
					}
				};
				for (let e of Object.keys(t)) e !== "name" && e !== "message" && e !== "stack" && o(e, i[e]);
				"cause" in t && o("cause", i.cause), t instanceof AggregateError && o("errors", t.errors);
				let s = [
					"error",
					t.name,
					t.message
				];
				return a ? (s.push(r && r.stack ? r.stack : null), s.push(a)) : r && r.stack && s.push(r.stack), s;
			}
			case "undefined": return this.encodingLevel === "structuredClonable" ? void 0 : ["undefined"];
			case "stub":
			case "rpc-promise": {
				if (!this.source) throw Error("Can't serialize RPC stubs in this context.");
				let { hook: t, pathIfPromise: n } = ut(e), r = this.exporter.getImport(t);
				return r === void 0 ? (t = n ? t.get(n) : t.dup(), this.devaluateHook(n ? "promise" : "export", t)) : n ? n.length > 0 ? [
					"pipeline",
					r,
					n
				] : ["pipeline", r] : ["import", r];
			}
			case "function":
			case "rpc-target": {
				if (!this.source) throw Error("Can't serialize RPC stubs in this context.");
				let n = this.source.getHookForRpcTarget(e, t);
				return this.devaluateHook("export", n);
			}
			case "rpc-thenable": {
				if (!this.source) throw Error("Can't serialize RPC stubs in this context.");
				let n = this.source.getHookForRpcTarget(e, t);
				return this.devaluateHook("promise", n);
			}
			case "writable": {
				if (!this.source) throw Error("Can't serialize WritableStream in this context.");
				let n = this.source.getHookForWritableStream(e, t);
				return this.devaluateHook("writable", n);
			}
			case "readable": {
				if (!this.source) throw Error("Can't serialize ReadableStream in this context.");
				let n = this.source.getHookForReadableStream(e, t);
				return ["readable", this.exporter.createPipe(e, n)];
			}
			default: throw Error("unreachable");
		}
	}
	devaluateHook(e, t) {
		this.exports ||= [];
		let n = e === "promise" ? this.exporter.exportPromise(t) : this.exporter.exportStub(t);
		return this.exports.push(n), [e, n];
	}
};
function Et(e, t) {
	return new k(new M(new Response(t).arrayBuffer().then((t) => {
		let n = new Uint8Array(t), r = new Request(e, { body: n });
		return new j(A.fromAppReturn(r));
	})), []);
}
function en(e, t) {
	return new k(new M(Tt(e, t).then((e) => new j(A.fromAppReturn(e)))), []);
}
var tn = class e {
	importer;
	encodingLevel;
	limits;
	constructor(e, t = "string") {
		this.importer = e, this.encodingLevel = t, this.limits = e.getLimits();
	}
	hooks = [];
	promises = [];
	evaluate(e) {
		return this.evaluateWithDepth(e, 0);
	}
	evaluateWithDepth(e, t) {
		let n = A.forEvaluate(this.hooks, this.promises);
		try {
			return n.value = this.evaluateImpl(e, n, "value", t), n;
		} catch (e) {
			throw n.dispose(), e;
		}
	}
	evaluateCopy(e) {
		return this.evaluate(structuredClone(e));
	}
	evaluateImpl(t, n, r, i) {
		let a = this.limits.maxDepth;
		if (i >= a) throw TypeError(`Deserialization exceeded maximum allowed message depth of ${a}.`);
		if (this.encodingLevel === "structuredClonable" && (t instanceof Date || typeof t == "bigint")) return t;
		if (t instanceof Array) {
			if (t.length == 1 && t[0] instanceof Array) {
				let e = t[0];
				for (let t = 0; t < e.length; t++) e[t] = this.evaluateImpl(e[t], e, t, i + 1);
				return e;
			}
			switch (t[0]) {
				case "bigint":
					if (typeof t[1] == "string") {
						let e = t[1], n = this.limits.maxBigIntDigits;
						if (e.length > n) throw TypeError(`Deserialized bigint exceeds maximum length of ${n} digits.`);
						return BigInt(e);
					}
					break;
				case "date":
					if (t[1] === null) return /* @__PURE__ */ new Date(NaN);
					if (typeof t[1] == "number") return new Date(t[1]);
					break;
				case "bytes": {
					let e;
					if (t[1] instanceof Uint8Array) e = t[1];
					else if (typeof t[1] == "string") {
						if (typeof Buffer < "u") e = Buffer.from(t[1], "base64");
						else if (Uint8Array.fromBase64) e = Uint8Array.fromBase64(t[1]);
						else {
							let n = atob(t[1]), r = n.length;
							e = new Uint8Array(r);
							for (let t = 0; t < r; t++) e[t] = n.charCodeAt(t);
						}
					} else break;
					if (t.length === 2) return e;
					if (typeof t[2] != "string") throw TypeError(`Unknown bytes type marker type: ${typeof t[2]}`);
					if (!yt(t[2])) {
						let e = t[2].slice(0, 64);
						throw TypeError(`Unknown bytes type marker: ${e}`);
					}
					let n = t[2], r = bt[n];
					if (r !== void 0 && e.byteLength % r !== 0) throw TypeError(`Invalid byte length ${e.byteLength} for ${n}; expected a multiple of ${r}`);
					let i = e.buffer.slice(e.byteOffset, e.byteOffset + e.byteLength);
					switch (!_t && r !== void 0 && Ct(new Uint8Array(i), r), n) {
						case "ArrayBuffer": return i;
						case "DataView": return new DataView(i);
						case "Int8Array": return new Int8Array(i);
						case "Uint8Array": return new Uint8Array(i);
						case "Uint8ClampedArray": return new Uint8ClampedArray(i);
						case "Int16Array": return new Int16Array(i);
						case "Uint16Array": return new Uint16Array(i);
						case "Int32Array": return new Int32Array(i);
						case "Uint32Array": return new Uint32Array(i);
						case "BigInt64Array": return new BigInt64Array(i);
						case "BigUint64Array": return new BigUint64Array(i);
						case "Float32Array": return new Float32Array(i);
						case "Float64Array": return new Float64Array(i);
					}
				}
				case "error":
					if (t.length >= 3 && typeof t[1] == "string" && typeof t[2] == "string") {
						let e = N[t[1]] || Error, n = e === AggregateError ? new e([], t[2]) : new e(t[2]);
						if (typeof t[3] == "string" && (n.stack = t[3]), t.length >= 5) {
							let e = t[4];
							if (!e || typeof e != "object" || Array.isArray(e)) break;
							let r = n;
							for (let t of Object.keys(e)) t !== "name" && t !== "message" && t !== "stack" && (t in Object.prototype || t === "toJSON" ? this.evaluateImpl(e[t], n, t, i + 1) : r[t] = this.evaluateImpl(e[t], n, t, i + 1));
						}
						return n;
					}
					break;
				case "undefined":
					if (t.length === 1) return;
					break;
				case "inf": return 1e400;
				case "-inf": return -1e400;
				case "nan": return NaN;
				case "url":
					if (t.length === 2 && typeof t[1] == "string") return new URL(t[1]);
					break;
				case "headers":
					if (t.length === 2 && t[1] instanceof Array) return new Headers(t[1]);
					break;
				case "request": {
					if (t.length !== 3 || typeof t[1] != "string") break;
					let e = t[1], a = t[2];
					if (typeof a != "object" || !a) break;
					if (a.body && (a.body = this.evaluateImpl(a.body, a, "body", i + 1), !(a.body === null || typeof a.body == "string" || a.body instanceof Uint8Array || a.body instanceof ReadableStream))) throw TypeError("Request body must be of type ReadableStream.");
					if (a.signal && (a.signal = this.evaluateImpl(a.signal, a, "signal", i + 1), !(a.signal instanceof AbortSignal))) throw TypeError("Request siganl must be of type AbortSignal.");
					if (a.headers && !(a.headers instanceof Array)) throw TypeError("Request headers must be serialized as an array of pairs.");
					let o = new Request(e, a);
					if (a.body instanceof ReadableStream && o.body === void 0) {
						let e = Et(o, a.body);
						return this.promises.push({
							promise: e,
							parent: n,
							property: r
						}), e;
					}
					return o;
				}
				case "response": {
					if (t.length !== 3) break;
					let e = this.evaluateImpl(t[1], n, r, i + 1);
					if (!(e === null || typeof e == "string" || e instanceof Uint8Array || e instanceof ReadableStream)) throw TypeError("Response body must be of type ReadableStream.");
					let a = t[2];
					if (typeof a != "object" || !a) break;
					if (a.webSocket) throw TypeError("Can't deserialize a Response containing a webSocket.");
					if (a.headers && !(a.headers instanceof Array)) throw TypeError("Request headers must be serialized as an array of pairs.");
					return new Response(e, a);
				}
				case "blob": {
					if (t.length !== 3 || typeof t[1] != "string") break;
					let e = t[1], a = this.evaluateImpl(t[2], n, r, i + 1);
					if (!(a instanceof ReadableStream)) throw TypeError("Blob content must be serialized as a ReadableStream.");
					let o = en(a, e);
					return this.promises.push({
						promise: o,
						parent: n,
						property: r
					}), o;
				}
				case "import":
				case "pipeline": {
					if (t.length < 2 || t.length > 4 || typeof t[1] != "number") break;
					let a = this.importer.getExport(t[1]);
					if (!a) throw Error(`no such entry on exports table: ${t[1]}`);
					let o = t[0] == "pipeline", s = (e) => {
						if (o) {
							let t = new k(e, []);
							return this.promises.push({
								promise: t,
								parent: n,
								property: r
							}), t;
						}
						return this.hooks.push(e), new k(e, []);
					};
					if (t.length == 2) return s(o ? a.get([]) : a.dup());
					let c = t[2];
					if (!(c instanceof Array) || !c.every((e) => typeof e == "string" || typeof e == "number")) break;
					if (t.length == 3) return s(a.get(c));
					let l = t[3];
					if (!(l instanceof Array)) break;
					return l = new e(this.importer).evaluateWithDepth([l], i), s(a.call(c, l));
				}
				case "remap": {
					if (t.length !== 5 || typeof t[1] != "number" || !(t[2] instanceof Array) || !(t[3] instanceof Array) || !(t[4] instanceof Array)) break;
					let e = this.importer.getExport(t[1]);
					if (!e) throw Error(`no such entry on exports table: ${t[1]}`);
					let i = t[2];
					if (!i.every((e) => typeof e == "string" || typeof e == "number")) break;
					let a = t[3].map((e) => {
						if (!(e instanceof Array) || e.length !== 2 || e[0] !== "import" && e[0] !== "export" || typeof e[1] != "number") throw TypeError(`unknown map capture: ${JSON.stringify(e)}`);
						if (e[0] === "export") return this.importer.importStub(e[1]);
						{
							let t = this.importer.getExport(e[1]);
							if (!t) throw Error(`no such entry on exports table: ${e[1]}`);
							return t.dup();
						}
					}), o = t[4], s = new k(e.map(i, a, o), []);
					return this.promises.push({
						promise: s,
						parent: n,
						property: r
					}), s;
				}
				case "export":
				case "promise":
					if (typeof t[1] == "number") {
						if (t[0] == "promise") {
							let e = new k(this.importer.importPromise(t[1]), []);
							return this.promises.push({
								parent: n,
								property: r,
								promise: e
							}), e;
						}
						{
							let e = this.importer.importStub(t[1]);
							return this.hooks.push(e), new at(e);
						}
					}
					break;
				case "writable":
					if (typeof t[1] == "number") {
						let e = this.importer.importStub(t[1]), n = et.createWritableStreamFromHook(e);
						return this.hooks.push(e), n;
					}
					break;
				case "readable": if (typeof t[1] == "number") {
					let e = this.importer.getPipeReadable(t[1]), n = et.createReadableStreamHook(e);
					return this.hooks.push(n), e;
				}
			}
			throw TypeError(`unknown special value: ${JSON.stringify(t)}`);
		}
		if (t instanceof Object) {
			for (let e in t) e in Object.prototype || e === "toJSON" ? (this.evaluateImpl(t[e], t, e, i + 1), delete t[e]) : t[e] = this.evaluateImpl(t[e], t, e, i + 1);
			return t;
		}
		return t;
	}
}, nn = 16, rn = 8, an = 16, on = 64;
function sn(e) {
	return 2 + e.length * 3;
}
function cn(e, t, n = 0) {
	if (n >= on) return rn;
	switch (typeof e) {
		case "string": return sn(e);
		case "number":
		case "bigint": return 16;
		case "boolean": return 8;
		case "undefined": return 16;
		case "object": {
			if (e === null) return 8;
			if (ArrayBuffer.isView(e) || e instanceof ArrayBuffer) return an + e.byteLength;
			if (typeof Blob < "u" && e instanceof Blob) return an + e.size;
			if (e instanceof Date) return 16;
			if ((t ??= /* @__PURE__ */ new WeakSet()).has(e)) return rn;
			if (t.add(e), e instanceof Array) {
				let r = nn;
				for (let i of e) r += rn + cn(i, t, n + 1);
				return r;
			}
			if (e instanceof Error) {
				let r = nn + sn(e.name) + sn(e.message) + sn(e.stack ?? "");
				for (let i of Object.keys(e)) r += rn + sn(i) + cn(e[i], t, n + 1);
				return r;
			}
			let r = nn;
			for (let i of Object.keys(e)) r += rn + sn(i) + cn(e[i], t, n + 1);
			return r;
		}
		default: return 16;
	}
}
var ln = class {
	session;
	importId;
	constructor(e, t, n) {
		this.session = e, this.importId = t, n && (this.activePull = Promise.withResolvers());
	}
	localRefcount = 0;
	remoteRefcount = 1;
	activePull;
	resolution;
	onBrokenRegistrations;
	resolve(e) {
		if (this.localRefcount == 0) e.dispose();
		else {
			if (this.resolution = e, this.sendRelease(), this.onBrokenRegistrations) {
				for (let t of this.onBrokenRegistrations) {
					let n = this.session.onBrokenCallbacks[t], r = this.session.onBrokenCallbacks.length;
					e.onBroken(n), this.session.onBrokenCallbacks[r] === n ? delete this.session.onBrokenCallbacks[r] : delete this.session.onBrokenCallbacks[t];
				}
				this.onBrokenRegistrations = void 0;
			}
			this.activePull &&= (this.activePull.resolve(), void 0);
		}
	}
	async awaitResolution() {
		return this.activePull ||= (this.session.sendPull(this.importId), Promise.withResolvers()), await this.activePull.promise, this.resolution.pull();
	}
	dispose() {
		this.resolution ? this.resolution.dispose() : (this.abort(/* @__PURE__ */ Error("RPC was canceled because the RpcPromise was disposed.")), this.sendRelease());
	}
	abort(e) {
		this.resolution || (this.resolution = new E(e), this.activePull &&= (this.activePull.reject(e), void 0), this.onBrokenRegistrations = void 0);
	}
	onBroken(e) {
		if (this.resolution) this.resolution.onBroken(e);
		else {
			let t = this.session.onBrokenCallbacks.length;
			this.session.onBrokenCallbacks.push(e), this.onBrokenRegistrations ||= [], this.onBrokenRegistrations.push(t);
		}
	}
	sendRelease() {
		this.remoteRefcount > 0 && (this.session.sendRelease(this.importId, this.remoteRefcount), this.remoteRefcount = 0);
	}
}, un = class e extends tt {
	isPromise;
	entry;
	constructor(e, t) {
		super(), this.isPromise = e, ++t.localRefcount, this.entry = t;
	}
	collectPath(e) {
		return this;
	}
	getEntry() {
		if (this.entry) return this.entry;
		throw Error("This RpcImportHook was already disposed.");
	}
	getEntryTakingOwnership(e) {
		try {
			return this.getEntry();
		} catch (t) {
			throw e(), t;
		}
	}
	call(e, t) {
		let n = this.getEntryTakingOwnership(() => t.dispose());
		return n.resolution ? n.resolution.call(e, t) : n.session.sendCall(n.importId, e, t);
	}
	stream(e, t) {
		let n = this.getEntryTakingOwnership(() => t.dispose());
		return n.resolution ? n.resolution.stream(e, t) : n.session.sendStream(n.importId, e, t);
	}
	map(e, t, n) {
		let r = this.getEntryTakingOwnership(() => {
			for (let e of t) e.dispose();
		});
		return r.resolution ? r.resolution.map(e, t, n) : r.session.sendMap(r.importId, e, t, n);
	}
	get(e) {
		let t = this.getEntry();
		return t.resolution ? t.resolution.get(e) : t.session.sendCall(t.importId, e);
	}
	dup() {
		return new e(!1, this.getEntry());
	}
	pull() {
		let e = this.getEntry();
		if (!this.isPromise) throw Error("Can't pull this hook because it's not a promise hook.");
		return e.resolution ? e.resolution.pull() : e.awaitResolution();
	}
	ignoreUnhandledRejections() {}
	dispose() {
		let e = this.entry;
		this.entry = void 0, e && --e.localRefcount === 0 && e.dispose();
	}
	onBroken(e) {
		this.entry && this.entry.onBroken(e);
	}
}, dn = class extends un {
	session;
	constructor(e) {
		super(!1, e), this.session = e.session;
	}
	dispose() {
		if (this.session) {
			let e = this.session;
			this.session = void 0, e.shutdown();
		}
	}
}, fn = class {
	transport;
	options;
	exports = [];
	reverseExports = /* @__PURE__ */ new Map();
	imports = [];
	abortReason;
	cancelReadLoop;
	nextExportId = -1;
	onBatchDone;
	pullCount = 0;
	onBrokenCallbacks = [];
	encodingLevel;
	limits;
	constructor(e, t, n) {
		this.transport = e, this.options = n;
		let r = "string";
		if ("encodingLevel" in e) {
			let t = e.encodingLevel;
			if (t !== void 0) {
				if (t !== "string" && t !== "jsonCompatible" && t !== "jsonCompatibleWithBytes" && t !== "structuredClonable") throw TypeError(`Unknown transport encodingLevel: ${String(t)}`);
				r = t;
			}
		}
		this.encodingLevel = r, this.limits = {
			...gt,
			...n.limits
		}, this.exports.push({
			hook: t,
			refcount: 1
		}), this.imports.push(new ln(this, 0, !1)), this.readLoop().catch((e) => this.abort(e));
	}
	getMainImport() {
		return new dn(this.imports[0]);
	}
	shutdown() {
		this.abort(/* @__PURE__ */ Error("RPC session was shut down by disposing the main stub"), !1);
	}
	exportStub(e) {
		if (this.abortReason) throw this.abortReason;
		let t = this.reverseExports.get(e);
		if (t !== void 0) return ++this.exports[t].refcount, t;
		{
			let t = this.nextExportId--;
			return this.exports[t] = {
				hook: e,
				refcount: 1
			}, this.reverseExports.set(e, t), t;
		}
	}
	exportPromise(e) {
		if (this.abortReason) throw this.abortReason;
		let t = this.nextExportId--;
		return this.exports[t] = {
			hook: e,
			refcount: 1
		}, this.reverseExports.set(e, t), this.ensureResolvingExport(t), t;
	}
	unexport(e) {
		for (let t of e) this.releaseExport(t, 1);
	}
	releaseExport(e, t) {
		let n = this.exports[e];
		if (!n) throw Error(`no such export ID: ${e}`);
		if (n.refcount < t) throw Error(`refcount would go negative: ${n.refcount} < ${t}`);
		n.refcount -= t, n.refcount === 0 && (delete this.exports[e], this.reverseExports.delete(n.hook), n.hook.dispose());
	}
	onSendError(e) {
		if (this.options.onSendError) return this.options.onSendError(e);
	}
	ensureResolvingExport(e) {
		let t = this.exports[e];
		if (!t) throw Error(`no such export ID: ${e}`);
		if (!t.pull) {
			let n = async () => {
				let e = t.hook;
				for (;;) {
					let t = await e.pull();
					if (t.value instanceof at) {
						let { hook: n, pathIfPromise: r } = ut(t.value);
						if (r && r.length == 0 && this.getImport(e) === void 0) {
							e = n;
							continue;
						}
					}
					return t;
				}
			}, r = t.autoRelease;
			++this.pullCount, t.pull = n().then((t) => {
				let n = P.devaluate(t.value, void 0, this, t, this.encodingLevel);
				this.send([
					"resolve",
					e,
					n
				]), r && this.releaseExport(e, 1);
			}, (t) => {
				this.send([
					"reject",
					e,
					P.devaluate(t, void 0, this, void 0, this.encodingLevel)
				]), r && this.releaseExport(e, 1);
			}).catch((t) => {
				try {
					this.send([
						"reject",
						e,
						P.devaluate(t, void 0, this, void 0, this.encodingLevel)
					]), r && this.releaseExport(e, 1);
				} catch (e) {
					this.abort(e);
				}
			}).finally(() => {
				--this.pullCount === 0 && this.onBatchDone && this.onBatchDone.resolve();
			});
		}
	}
	getImport(e) {
		if (e instanceof un && e.entry && e.entry.session === this) return e.entry.importId;
	}
	importStub(e) {
		if (this.abortReason) throw this.abortReason;
		let t = this.imports[e];
		return t || (t = new ln(this, e, !1), this.imports[e] = t), new un(!1, t);
	}
	importPromise(e) {
		if (this.abortReason) throw this.abortReason;
		if (this.imports[e]) return new E(/* @__PURE__ */ Error("Bug in RPC system: The peer sent a promise reusing an existing export ID."));
		let t = new ln(this, e, !0);
		return this.imports[e] = t, new un(!0, t);
	}
	getExport(e) {
		return this.exports[e]?.hook;
	}
	getPipeReadable(e) {
		let t = this.exports[e];
		if (!t || !t.pipeReadable) throw Error(`Export ${e} is not a pipe or its readable end was already consumed.`);
		let n = t.pipeReadable;
		return t.pipeReadable = void 0, n;
	}
	getLimits() {
		return this.limits;
	}
	createPipe(e, t) {
		if (this.abortReason) throw this.abortReason;
		this.send(["pipe"]);
		let n = this.imports.length, r = new ln(this, n, !1);
		this.imports.push(r);
		let i = new un(!1, r), a = et.createWritableStreamFromHook(i);
		return e.pipeTo(a).catch(() => {}).finally(() => t.dispose()), n;
	}
	send(e) {
		if (this.abortReason !== void 0) return 0;
		if (this.encodingLevel === "string") {
			let t;
			try {
				t = JSON.stringify(e);
			} catch (e) {
				try {
					this.abort(e);
				} catch {}
				throw e;
			}
			try {
				let e = this.transport.send(t);
				e !== void 0 && typeof e.catch == "function" && e.catch((e) => this.abort(e, !1));
			} catch (e) {
				queueMicrotask(() => this.abort(e, !1));
			}
			return t.length;
		}
		try {
			let t = this.transport.send(e);
			if (typeof t == "number") return t;
			t && typeof t.then == "function" && Promise.resolve(t).catch((e) => this.abort(e, !1));
		} catch (e) {
			queueMicrotask(() => this.abort(e, !1));
		}
	}
	sendCall(e, t, n) {
		if (this.abortReason) throw n?.dispose(), this.abortReason;
		let r = [
			"pipeline",
			e,
			t
		];
		if (n) {
			let e;
			try {
				e = P.devaluate(n.value, void 0, this, n, this.encodingLevel);
			} catch (e) {
				throw n.dispose(), e;
			}
			r.push(e[0]);
		}
		this.send(["push", r]);
		let i = new ln(this, this.imports.length, !1);
		return this.imports.push(i), new un(!0, i);
	}
	sendStream(e, t, n) {
		if (this.abortReason) throw n.dispose(), this.abortReason;
		let r = [
			"pipeline",
			e,
			t
		], i;
		try {
			i = P.devaluate(n.value, void 0, this, n, this.encodingLevel);
		} catch (e) {
			throw n.dispose(), e;
		}
		r.push(i[0]);
		let a = ["stream", r], o = this.send(a);
		o === void 0 && (o = cn(a));
		let s = this.imports.length, c = new ln(this, s, !0);
		return c.remoteRefcount = 0, c.localRefcount = 1, this.imports.push(c), {
			promise: c.awaitResolution().then((e) => {
				e.dispose(), delete this.imports[s];
			}, (e) => {
				throw delete this.imports[s], e;
			}),
			size: o
		};
	}
	sendMap(e, t, n, r) {
		if (this.abortReason) {
			for (let e of n) e.dispose();
			throw this.abortReason;
		}
		let i = [
			"remap",
			e,
			t,
			n.map((e) => {
				let t = this.getImport(e);
				return t === void 0 ? ["export", this.exportStub(e)] : ["import", t];
			}),
			r
		];
		this.send(["push", i]);
		let a = new ln(this, this.imports.length, !1);
		return this.imports.push(a), new un(!0, a);
	}
	sendPull(e) {
		if (this.abortReason) throw this.abortReason;
		this.send(["pull", e]);
	}
	sendRelease(e, t) {
		this.abortReason || (this.send([
			"release",
			e,
			t
		]), delete this.imports[e]);
	}
	abort(e, t = !0) {
		if (this.abortReason === void 0) {
			if (this.cancelReadLoop?.(e), this.cancelReadLoop = void 0, t) try {
				let t = ["abort", P.devaluate(e, void 0, this, void 0, this.encodingLevel)];
				if (this.encodingLevel === "string") {
					let e = this.transport.send(JSON.stringify(t));
					e !== void 0 && typeof e.catch == "function" && e.catch((e) => {});
				} else {
					let e = this.transport.send(t);
					e && typeof e.then == "function" && Promise.resolve(e).catch((e) => {});
				}
			} catch {}
			if (e === void 0 && (e = "undefined"), this.abortReason = e, this.onBatchDone && this.onBatchDone.reject(e), this.transport.abort) try {
				this.transport.abort(e);
			} catch (e) {
				Promise.resolve(e);
			}
			for (let t in this.onBrokenCallbacks) try {
				this.onBrokenCallbacks[t](e);
			} catch (e) {
				Promise.resolve(e);
			}
			for (let t in this.imports) this.imports[t].abort(e);
			for (let e in this.exports) this.exports[e].hook.dispose();
		}
	}
	async readLoop() {
		for (; !this.abortReason;) {
			let e = Promise.withResolvers(), t;
			this.cancelReadLoop = e.reject;
			try {
				t = await Promise.race([this.transport.receive(), e.promise]);
			} finally {
				this.cancelReadLoop === e.reject && (this.cancelReadLoop = void 0);
			}
			if (this.encodingLevel === "string" && t.length > this.limits.maxMessageSize) throw TypeError(`Incoming message exceeds maximum size of ${this.limits.maxMessageSize} UTF-16 code units.`);
			if (this.abortReason) break;
			let n = this.encodingLevel === "string" ? JSON.parse(t) : t;
			if (n instanceof Array) switch (n[0]) {
				case "push":
					if (n.length > 1) {
						let e = new j(new tn(this, this.encodingLevel).evaluate(n[1]));
						e.ignoreUnhandledRejections(), this.exports.push({
							hook: e,
							refcount: 1
						});
						continue;
					}
					break;
				case "stream":
					if (n.length > 1) {
						let e = new j(new tn(this, this.encodingLevel).evaluate(n[1]));
						e.ignoreUnhandledRejections();
						let t = this.exports.length;
						this.exports.push({
							hook: e,
							refcount: 1,
							autoRelease: !0
						}), this.ensureResolvingExport(t);
						continue;
					}
					break;
				case "pipe": {
					let { readable: e, writable: t } = new TransformStream(), n = et.createWritableStreamHook(t);
					this.exports.push({
						hook: n,
						refcount: 1,
						pipeReadable: e
					});
					continue;
				}
				case "pull": {
					let e = n[1];
					if (typeof e == "number") {
						this.ensureResolvingExport(e);
						continue;
					}
					break;
				}
				case "resolve":
				case "reject": {
					let e = n[1];
					if (typeof e == "number" && n.length > 2) {
						let t = this.imports[e];
						if (t) {
							if (n[0] == "resolve") t.resolve(new j(new tn(this, this.encodingLevel).evaluate(n[2])));
							else {
								let e = new tn(this, this.encodingLevel).evaluate(n[2]);
								e.dispose(), t.resolve(new E(e.value));
							}
						} else n[0] == "resolve" && new tn(this, this.encodingLevel).evaluate(n[2]).dispose();
						continue;
					}
					break;
				}
				case "release": {
					let e = n[1], t = n[2];
					if (typeof e == "number" && typeof t == "number") {
						this.releaseExport(e, t);
						continue;
					}
					break;
				}
				case "abort": {
					let e = new tn(this, this.encodingLevel).evaluate(n[1]);
					e.dispose(), this.abort(e.value, !1);
				}
			}
			throw Error(`bad RPC message: ${JSON.stringify(n)}`);
		}
	}
	async drain() {
		if (this.abortReason) throw this.abortReason;
		if (this.pullCount > 0) {
			let { promise: e, resolve: t, reject: n } = Promise.withResolvers();
			this.onBatchDone = {
				resolve: t,
				reject: n
			}, await e;
		}
	}
	getStats() {
		let e = {
			imports: 0,
			exports: 0
		};
		for (let t in this.imports) ++e.imports;
		for (let t in this.exports) ++e.exports;
		return e;
	}
}, pn = class {
	#e;
	#t;
	constructor(e, t, n = {}) {
		let r;
		r = t ? new j(A.fromAppReturn(t)) : new E(/* @__PURE__ */ Error("This connection has no main object.")), this.#e = new fn(e, r, n), this.#t = new at(this.#e.getMainImport());
	}
	getRemoteMain() {
		return this.#t;
	}
	getStats() {
		return this.#e.getStats();
	}
	drain() {
		return this.#e.drain();
	}
}, mn = class {
	constructor(e) {
		this.#e = e, e.binaryType = "arraybuffer", e.readyState === WebSocket.CONNECTING && (this.#t = [], e.addEventListener("open", (t) => {
			try {
				for (let t of this.#t) e.send(t);
			} catch (e) {
				this.#o(e);
			}
			this.#t = void 0;
		})), e.addEventListener("message", (e) => {
			this.#a || (typeof e.data == "string" || e.data instanceof ArrayBuffer ? this.#n ? (this.#n(e.data), this.#n = void 0, this.#r = void 0) : this.#i.push(e.data) : this.#o(/* @__PURE__ */ TypeError("Received unexpected message type from WebSocket.")));
		}), e.addEventListener("close", (e) => {
			this.#o(/* @__PURE__ */ Error(`Peer closed WebSocket: ${e.code} ${e.reason}`));
		}), e.addEventListener("error", (e) => {
			this.#o(/* @__PURE__ */ Error("WebSocket connection failed."));
		});
	}
	#e;
	#t;
	#n;
	#r;
	#i = [];
	#a;
	send(e) {
		this.#t === void 0 ? this.#e.send(e) : this.#t.push(e);
	}
	receive() {
		return this.#i.length > 0 ? Promise.resolve(this.#i.shift()) : this.#a ? Promise.reject(this.#a) : new Promise((e, t) => {
			this.#n = e, this.#r = t;
		});
	}
	abort(e) {
		let t;
		t = e instanceof Error ? e.message : `${e}`;
		let n = new TextEncoder().encode(t);
		n.length > 123 && (t = new TextDecoder().decode(n.subarray(0, 123), { stream: !0 })), this.#e.close(3e3, t), this.#a ||= e;
	}
	#o(e) {
		this.#a || (this.#a = e, this.#r &&= (this.#r(e), this.#n = void 0, void 0));
	}
}, hn, gn = class {
	context;
	captureMap = /* @__PURE__ */ new Map();
	instructions = [];
	constructor(e, t) {
		this.context = hn ? {
			parent: hn,
			captures: [],
			subject: hn.capture(e),
			path: t
		} : {
			parent: void 0,
			captures: [],
			subject: e,
			path: t
		}, hn = this;
	}
	unregister() {
		hn = this.context.parent;
	}
	makeInput() {
		return new vn(this, 0);
	}
	makeOutput(e) {
		let t;
		try {
			t = P.devaluate(e.value, void 0, this, e);
		} finally {
			e.dispose();
		}
		return this.instructions.push(t), this.context.parent ? (this.context.parent.instructions.push([
			"remap",
			this.context.subject,
			this.context.path,
			this.context.captures.map((e) => ["import", e]),
			this.instructions
		]), new vn(this.context.parent, this.context.parent.instructions.length)) : this.context.subject.map(this.context.path, this.context.captures, this.instructions);
	}
	pushCall(e, t, n) {
		let r = P.devaluate(n.value, void 0, this, n);
		r = r[0];
		let i = this.capture(e.dup());
		return this.instructions.push([
			"pipeline",
			i,
			t,
			r
		]), new vn(this, this.instructions.length);
	}
	pushGet(e, t) {
		let n = this.capture(e.dup());
		return this.instructions.push([
			"pipeline",
			n,
			t
		]), new vn(this, this.instructions.length);
	}
	capture(e) {
		if (e instanceof vn && e.mapper === this) return e.idx;
		let t = this.captureMap.get(e);
		if (t === void 0) {
			if (this.context.parent) {
				let t = this.context.parent.capture(e);
				this.context.captures.push(t);
			} else this.context.captures.push(e);
			t = -this.context.captures.length, this.captureMap.set(e, t);
		}
		return t;
	}
	exportStub(e) {
		throw Error("Can't construct an RpcTarget or RPC callback inside a mapper function. Try creating a new RpcStub outside the callback first, then using it inside the callback.");
	}
	exportPromise(e) {
		return this.exportStub(e);
	}
	getImport(e) {
		return this.capture(e);
	}
	unexport(e) {}
	createPipe(e) {
		throw Error("Cannot send ReadableStream inside a mapper function.");
	}
	onSendError(e) {}
};
Te.sendMap = (e, t, n) => {
	let r = new gn(e, t), i;
	try {
		i = A.fromAppReturn(rt(r.pushCall.bind(r), () => n(new k(r.makeInput(), []))));
	} finally {
		r.unregister();
	}
	if (i instanceof Promise) throw i.catch((e) => {}), Error("RPC map() callbacks cannot be async.");
	return new k(r.makeOutput(i), []);
};
function _n() {
	throw Error("Attempted to use an abstract placeholder from a mapper function. Please make sure your map function has no side effects.");
}
var vn = class extends tt {
	mapper;
	idx;
	constructor(e, t) {
		super(), this.mapper = e, this.idx = t;
	}
	dup() {
		return this;
	}
	dispose() {}
	get(e) {
		if (e.length == 0) return this;
		if (hn) return hn.pushGet(this, e);
		_n();
	}
	call(e, t) {
		t.dispose(), _n();
	}
	map(e, t, n) {
		for (let e of t) e.dispose();
		_n();
	}
	pull() {
		_n();
	}
	ignoreUnhandledRejections() {}
	onBroken(e) {
		_n();
	}
}, yn = class {
	captures;
	variables;
	constructor(e, t) {
		this.captures = e, this.variables = [t];
	}
	dispose() {
		for (let e of this.variables) e.dispose();
	}
	apply(e) {
		try {
			if (e.length < 1) throw Error("Invalid empty mapper function.");
			for (let t of e.slice(0, -1)) {
				let e = new tn(this).evaluateCopy(t);
				if (e.value instanceof at) {
					let t = ct(e.value);
					if (t) {
						this.variables.push(t);
						continue;
					}
				}
				this.variables.push(new j(e));
			}
			return new tn(this).evaluateCopy(e[e.length - 1]);
		} finally {
			for (let e of this.variables) e.dispose();
		}
	}
	importStub(e) {
		throw Error("A mapper function cannot refer to exports.");
	}
	importPromise(e) {
		return this.importStub(e);
	}
	getExport(e) {
		return e < 0 ? this.captures[-e - 1] : this.variables[e];
	}
	getPipeReadable(e) {
		throw Error("A mapper function cannot use pipe readables.");
	}
	getLimits() {
		return gt;
	}
};
function bn(e, t, n, r, i) {
	let a = new yn(r, new j(A.deepCopyFrom(e, t, n)));
	try {
		return a.apply(i);
	} finally {
		a.dispose();
	}
}
Te.applyMap = (e, t, n, r, i) => {
	try {
		let a;
		if (e instanceof k) throw Error("applyMap() can't be called on RpcPromise");
		if (e instanceof Array) {
			let t = [];
			try {
				for (let a of e) t.push(bn(a, e, n, r, i));
			} catch (e) {
				for (let e of t) e.dispose();
				throw e;
			}
			a = A.fromArray(t);
		} else a = e == null ? A.fromAppReturn(e) : bn(e, t, n, r, i);
		return new j(a);
	} finally {
		for (let e of r) e.dispose();
	}
};
var xn = class e extends tt {
	state;
	static create(t) {
		return new e({
			refcount: 1,
			writer: t.getWriter(),
			closed: !1
		});
	}
	constructor(e, t) {
		super(), this.state = e, t && ++e.refcount;
	}
	getState() {
		if (this.state) return this.state;
		throw Error("Attempted to use a WritableStreamStubHook after it was disposed.");
	}
	call(e, t) {
		try {
			let n = this.getState();
			if (e.length !== 1 || typeof e[0] != "string") throw Error("WritableStream stub only supports direct method calls");
			let r = e[0];
			if (r !== "write" && r !== "close" && r !== "abort") throw Error(`Unknown WritableStream method: ${r}`);
			return (r === "close" || r === "abort") && (n.closed = !0), new M((r === "write" ? t.deliverStreamWrite(n.writer) : t.deliverCall(n.writer[r], n.writer)).then((e) => new j(e)));
		} catch (e) {
			return t.dispose(), new E(e);
		}
	}
	map(e, t, n) {
		for (let e of t) e.dispose();
		return new E(/* @__PURE__ */ Error("Cannot use map() on a WritableStream"));
	}
	get(e) {
		return new E(/* @__PURE__ */ Error("Cannot access properties on a WritableStream stub"));
	}
	dup() {
		return new e(this.getState(), this);
	}
	pull() {
		return Promise.reject(/* @__PURE__ */ Error("Cannot pull a WritableStream stub"));
	}
	ignoreUnhandledRejections() {}
	dispose() {
		let e = this.state;
		this.state = void 0, e && --e.refcount === 0 && (e.closed || e.writer.abort(/* @__PURE__ */ Error("WritableStream RPC stub was disposed without calling close()")).catch(() => {}), e.writer.releaseLock());
	}
	onBroken(e) {}
}, Sn = 0x40000000, Cn = 65536, wn = 2, Tn = 1.25, En = .9, er = 3, tr = class {
	now;
	window = 262144;
	bytesInFlight = 0;
	inStartupPhase = !0;
	delivered = 0;
	deliveredTime = 0;
	firstAckTime = 0;
	firstAckDelivered = 0;
	minRtt = 1e400;
	roundsWithoutIncrease = 0;
	lastRoundWindow = 0;
	roundStartTime = 0;
	constructor(e) {
		this.now = e;
	}
	onSend(e) {
		this.bytesInFlight += e;
		let t = {
			sentTime: this.now(),
			size: e,
			deliveredAtSend: this.delivered,
			deliveredTimeAtSend: this.deliveredTime,
			windowAtSend: this.window,
			windowFullAtSend: this.bytesInFlight >= this.window
		};
		return {
			token: t,
			shouldBlock: t.windowFullAtSend
		};
	}
	onError(e) {
		this.bytesInFlight -= e.size;
	}
	onAck(e) {
		let t = this.now();
		this.delivered += e.size, this.deliveredTime = t, this.bytesInFlight -= e.size;
		let n = t - e.sentTime;
		if (this.minRtt = Math.min(this.minRtt, n), this.firstAckTime === 0) this.firstAckTime = t, this.firstAckDelivered = this.delivered;
		else {
			let n, r;
			e.deliveredTimeAtSend === 0 ? (n = this.firstAckTime, r = this.firstAckDelivered) : (n = e.deliveredTimeAtSend, r = e.deliveredAtSend);
			let i = t - n, a = (this.delivered - r) / i, o = this.inStartupPhase ? wn : Tn, s = a * this.minRtt * o;
			s = Math.min(s, e.windowAtSend * o), s = e.windowFullAtSend ? Math.max(s, e.windowAtSend * En) : Math.max(s, this.window), this.window = Math.max(Math.min(s, Sn), Cn), this.inStartupPhase && e.sentTime >= this.roundStartTime && (this.window > this.lastRoundWindow * Tn ? this.roundsWithoutIncrease = 0 : ++this.roundsWithoutIncrease >= er && (this.inStartupPhase = !1), this.roundStartTime = t, this.lastRoundWindow = this.window);
		}
		return this.bytesInFlight < this.window;
	}
}, nr = class e extends tt {
	state;
	static create(t) {
		return new e({
			refcount: 1,
			stream: t,
			canceled: !1
		});
	}
	constructor(e, t) {
		super(), this.state = e, t && ++e.refcount;
	}
	call(e, t) {
		return t.dispose(), new E(/* @__PURE__ */ Error("Cannot call methods on a ReadableStream stub"));
	}
	map(e, t, n) {
		for (let e of t) e.dispose();
		return new E(/* @__PURE__ */ Error("Cannot use map() on a ReadableStream"));
	}
	get(e) {
		return new E(/* @__PURE__ */ Error("Cannot access properties on a ReadableStream stub"));
	}
	dup() {
		let t = this.state;
		if (!t) throw Error("Attempted to dup a ReadableStreamStubHook after it was disposed.");
		return new e(t, this);
	}
	pull() {
		return Promise.reject(/* @__PURE__ */ Error("Cannot pull a ReadableStream stub"));
	}
	ignoreUnhandledRejections() {}
	dispose() {
		let e = this.state;
		this.state = void 0, e && --e.refcount === 0 && (e.canceled || (e.canceled = !0, e.stream.locked || e.stream.cancel(/* @__PURE__ */ Error("ReadableStream RPC stub was disposed without being consumed")).catch(() => {})));
	}
	onBroken(e) {}
};
et.createWritableStreamHook = xn.create, et.createWritableStreamFromHook = function(e) {
	let t, n = !1, r = new tr(() => performance.now()), i, a, o = () => {
		n || (n = !0, e.dispose());
	};
	return new WritableStream({
		write(n, s) {
			if (t !== void 0) throw t;
			let c = A.fromAppParams([n]), { promise: l, size: u } = e.stream(["write"], c);
			if (u === void 0) return l.catch((e) => {
				throw t === void 0 && (t = e), e;
			});
			{
				let { token: e, shouldBlock: n } = r.onSend(u);
				if (l.then(() => {
					r.onAck(e) && i && (i(), i = void 0, a = void 0);
				}, (n) => {
					r.onError(e), t === void 0 && (t = n, s.error(n), o()), a &&= (a(n), i = void 0, void 0);
				}), n) return new Promise((e, t) => {
					i = e, a = t;
				});
			}
		},
		async close() {
			if (t !== void 0) throw o(), t;
			let { promise: n } = e.stream(["close"], A.fromAppParams([]));
			try {
				await n;
			} catch (e) {
				throw t ?? e;
			} finally {
				o();
			}
		},
		abort(n) {
			if (t !== void 0) return;
			t = n ?? /* @__PURE__ */ Error("WritableStream was aborted"), a &&= (a(t), i = void 0, void 0);
			let { promise: r } = e.stream(["abort"], A.fromAppParams([n]));
			r.then(() => o(), () => o());
		}
	});
}, et.createReadableStreamHook = nr.create;
var rr = function(e, t, n) {
	return typeof e == "string" && (e = new WebSocket(e)), new pn(new mn(e), t, n).getRemoteMain();
}, 
// node_modules/agents/dist/client-D2GIRk9a.js
ir = class extends Se {
	constructor(e) {
		super(), this.socket = e;
	}
	message(e) {
		this.socket.dispatchEvent(new MessageEvent("message", { data: e }));
	}
}, ar = /* @__PURE__ */ new WeakMap(), or = /* @__PURE__ */ new WeakMap(), sr = class e extends EventTarget {
	constructor(t, n) {
		super(), this.CONNECTING = 0, this.OPEN = 1, this.CLOSING = 2, this.CLOSED = 3, this.readyState = e.CONNECTING, this.binaryType = "arraybuffer", this.bufferedAmount = 0, this.extensions = "", this.protocol = "", this.onopen = null, this.onmessage = null, this.onclose = null, this.onerror = null, re(this, ar, void 0), re(this, or, void 0), this.url = function(e) {
			let t = new URL(e);
			return t.protocol === "http:" && (t.protocol = "ws:"), t.protocol === "https:" && (t.protocol = "wss:"), t.searchParams.set(ne, x), t.toString();
		}(t), ae(ar, this, n ? new WebSocket(this.url, n) : new WebSocket(this.url)), ae(or, this, rr(C(ar, this), new ir(this))), C(ar, this).addEventListener("open", () => {
			this.readyState = e.OPEN, this.protocol = C(ar, this).protocol, this.dispatchEvent(new Event("open"));
		}), C(ar, this).addEventListener("close", (t) => {
			this.readyState = e.CLOSED, this.dispatchEvent(new CloseEvent("close", {
				code: t.code,
				reason: t.reason,
				wasClean: t.wasClean
			}));
		}), C(ar, this).addEventListener("error", () => {
			this.dispatchEvent(new Event("error"));
		});
	}
	dispatchEvent(e) {
		let t = Reflect.get(this, `on${e.type}`);
		return typeof t == "function" && Reflect.apply(t, this, [e]), super.dispatchEvent(e);
	}
	invoke(t, n) {
		if (this.readyState !== e.OPEN) return Promise.reject(/* @__PURE__ */ Error("Connection closed"));
		let r = C(or, this);
		return Promise.resolve(r[t](...n));
	}
	send(t) {
		if (this.readyState !== e.OPEN) throw new DOMException("WebSocket is not open", "InvalidStateError");
		C(or, this)[S](t).catch(() => {
			this.dispatchEvent(new Event("error"));
		});
	}
	close(t, n) {
		if (!(this.readyState >= e.CLOSING)) {
			this.readyState = e.CLOSING;
			try {
				C(or, this)[Symbol.dispose]();
			} catch {}
			C(ar, this).close(t, n);
		}
	}
};
sr.CONNECTING = 0, sr.OPEN = 1, sr.CLOSING = 2, sr.CLOSED = 3;
var cr = class extends Error {
	constructor(e) {
		let t = e.reason || `WebSocket closed with code ${e.code}`;
		super(`Agent connection closed: ${t}`), this.name = "AgentConnectionError", this.code = e.code, this.reason = e.reason, this.wasClean = e.wasClean;
	}
};
function lr(e) {
	return e !== void 0 && ("onChunk" in e || "onDone" in e || "onError" in e) ? {
		stream: e,
		timeout: void 0
	} : {
		stream: e?.stream,
		timeout: e?.timeout
	};
}
async function ur(e, t, n, r, i) {
	let { stream: a, timeout: o } = lr(r), s = o === void 0 ? a ? void 0 : i : o, c, l, u = (async () => {
		let r = await e.invoke(t, n);
		if (a && r instanceof ReadableStream) {
			for (c = r.getReader();;) {
				let { done: e, value: t } = await c.read();
				if (e) break;
				a.onChunk?.(t);
			}
			a.onDone?.(void 0);
		} else return r;
	})(), d = s ? new Promise((e, n) => {
		l = setTimeout(() => {
			c?.cancel().catch(() => {}), n(/* @__PURE__ */ Error(`RPC call to ${t} timed out after ${s}ms`));
		}, s);
	}) : void 0;
	try {
		return await (d ? Promise.race([u, d]) : u);
	} catch (e) {
		throw u.catch(() => {}), a?.onError?.(e instanceof Error ? e.message : String(e)), e;
	} finally {
		l && clearTimeout(l);
	}
}
var dr = /* @__PURE__ */ new WeakMap(), fr = class {
	constructor() {
		re(this, dr, []);
	}
	enqueue(e, t, n, r) {
		return new Promise((i, a) => {
			let { stream: o, timeout: s } = lr(n), c = s === void 0 ? o ? void 0 : r : s, l = Date.now(), u = {
				run: (s) => {
					let u = c === void 0 ? void 0 : Math.max(1, c - (Date.now() - l));
					ur(s, e, t, u === void 0 ? n : {
						stream: o,
						timeout: u
					}, r).then(i, a);
				},
				reject: (e) => {
					o?.onError?.(e.message), a(e);
				}
			};
			C(dr, this).push(u), c && setTimeout(() => {
				let t = C(dr, this).indexOf(u);
				t !== -1 && (C(dr, this).splice(t, 1), u.reject(/* @__PURE__ */ Error(`RPC call to ${e} timed out after ${c}ms`)));
			}, c);
		});
	}
	flush(e) {
		let t = C(dr, this);
		ae(dr, this, []);
		for (let n of t) n.run(e);
	}
	rejectAll(e) {
		let t = C(dr, this);
		ae(dr, this, []);
		let n = Error(e);
		for (let e of t) e.reject(n);
	}
}, 
// node_modules/agents/dist/socket-address.js
pr = Symbol.for("cloudflare.agents.socketAddressPending");
// node_modules/agents/dist/message-builder-DQVvJ18K.js
function mr(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function hr(e) {
	if (mr(e)) return {
		input: e,
		changed: !1
	};
	if (typeof e == "string" && e.trim().startsWith("{")) try {
		let t = JSON.parse(e);
		if (mr(t)) return {
			input: t,
			changed: !0
		};
	} catch {}
	return {
		input: {},
		changed: !0
	};
}
var gr = /* @__PURE__ */ new WeakMap(), _r = /* @__PURE__ */ new WeakSet(), vr = /* @__PURE__ */ new WeakMap();
function F(e, t, n) {
	return (typeof n == "string" ? vr.get(e)?.get(`${t}:${n}`) : void 0) ?? function(e, t) {
		for (let n = e.length - 1; n >= 0; n--) if (e[n].type === t) return e[n];
	}(e, t);
}
function yr(e, t, n) {
	let r = {
		type: t,
		text: "",
		state: "streaming",
		...n.providerMetadata == null ? {} : { providerMetadata: n.providerMetadata }
	};
	if (e.push(r), typeof n.id != "string") return;
	let i = vr.get(e);
	i || (i = /* @__PURE__ */ new Map(), vr.set(e, i)), i.set(`${t}:${n.id}`, r);
}
function br(e, t, n) {
	let r = F(e, t, n.id);
	typeof n.id == "string" && vr.get(e)?.delete(`${t}:${n.id}`), r && "state" in r && (r.state = "done", wr(r, n.providerMetadata));
}
var xr = /* @__PURE__ */ new Set(["approval-requested", "approval-responded"]);
function Sr(e, t) {
	if (!function(e, t) {
		if (t.type !== "tool-input-available") return !1;
		let n = Cr(e, t.toolCallId);
		return n ? xr.has(n.state) : !1;
	}(e, t)) return !1;
	let n = Cr(e, t.toolCallId);
	return n.input !== void 0 && !_r.has(n) ? !1 : (n.input = hr(t.input).input, _r.delete(n), t.providerExecuted != null && (n.providerExecuted = t.providerExecuted), t.providerMetadata != null && (n.callProviderMetadata = t.providerMetadata), t.toolMetadata != null && (n.toolMetadata = t.toolMetadata), t.title != null && (n.title = t.title), !0);
}
function Cr(e, t) {
	if (t) for (let n = e.length - 1; n >= 0; n--) {
		let r = e[n];
		if ("toolCallId" in r && r.toolCallId === t) return r;
	}
}
function wr(e, t) {
	t != null && (e.providerMetadata = {
		...e.providerMetadata,
		...t
	});
}
function Tr(e, t, n) {
	for (let r = e.length - 1; r >= 0; r--) {
		let i = e[r];
		if (i.type === t && "id" in i && i.id === n) return i;
	}
}
// node_modules/partysocket/dist/use-ws-CYFjFIcF.js
var Er = (e, t) => {
	let n = _.useRef(t);
	n.current = t, _.useEffect(() => {
		let t = (e) => n.current?.onOpen?.(e), r = (e) => n.current?.onMessage?.(e), i = (e) => n.current?.onClose?.(e), a = (e) => n.current?.onError?.(e);
		return e.addEventListener("open", t), e.addEventListener("close", i), e.addEventListener("error", a), e.addEventListener("message", r), () => {
			e.removeEventListener("open", t), e.removeEventListener("close", i), e.removeEventListener("error", a), e.removeEventListener("message", r);
		};
	}, [e]);
}, ei = (e) => [
	e.startClosed,
	e.minUptime,
	e.maxRetries,
	e.connectionTimeout,
	e.maxEnqueuedMessages,
	e.maxReconnectionDelay,
	e.minReconnectionDelay,
	e.reconnectionDelayGrowFactor,
	e.debug
];
function ti({ options: e, createSocket: t, createSocketMemoKey: n, createSocketDestinationKey: r }) {
	let { enabled: i = !0 } = e, a = _.useMemo(() => e, [n(e)]), [o, s] = _.useState(() => t({
		...a,
		startClosed: !0
	})), c = _.useRef(null), l = _.useRef(t);
	l.current = t;
	let u = _.useRef(i), d = _.useRef(a), f = _.useRef(!1), p = _.useRef(a), m = (e) => {
		let t = l.current({
			...a,
			startClosed: !0
		}), n = e.drainQueuedMessages();
		if (n.length > 0) {
			let e = r ? r(p.current) === r(a) : !1;
			if (a.transferEnqueuedMessages ?? e) for (let e of n) t.send(e);
			else console.warn(`PartySocket: discarded ${n.length} buffered message(s) while replacing the socket, because the connection destination changed. Pass transferEnqueuedMessages: true to deliver buffered messages to the new destination instead.`);
		}
		return p.current = a, t;
	}, h = _.useRef(m);
	return h.current = m, _.useEffect(() => {
		let e = d.current !== a;
		if (d.current = a, !i) return o.close(), u.current = i, e && (f.current = !0), () => {
			o.close();
		};
		if (!u.current && i) {
			u.current = i;
			let t = e || f.current;
			if (f.current = !1, !t) return o.reconnect(), () => {
				o.close();
			};
			let n = h.current(o);
			return s(n), () => {
				n.close();
			};
		}
		if (u.current = i, c.current === o) {
			if (e) {
				let e = h.current(o);
				return s(e), () => {
					e.close();
				};
			}
			return a.startClosed !== !0 && o.reconnect(), () => {
				o.close();
			};
		}
		return c.current ? c.current !== o && o.reconnect() : a.startClosed !== !0 && o.reconnect(), c.current = o, () => {
			o.close();
		};
	}, [
		o,
		a,
		i
	]), o;
}
// node_modules/agents/dist/react.js
var ni = /* @__PURE__ */ new Map();
function ri(e) {
	return JSON.stringify([
		e.host ?? null,
		e.basePath ?? null,
		e.party ?? null,
		e.prefix ?? null,
		e.room ?? null,
		e.path ?? null,
		e.protocol ?? null,
		e.protocols ?? null
	]);
}
function ii() {
	let e, t = {
		promise: new Promise((t) => {
			e = t;
		}),
		resolved: !1,
		resolve: () => {
			t.resolved = !0, e();
		}
	};
	return t;
}
var ai = /* @__PURE__ */ new WeakSet();
function oi(e) {
	let t = ni.get(e);
	if (t) {
		if (Date.now() >= t.expiresAt) ni.delete(e);
		else return t;
	}
}
function I(e) {
	ni.delete(e);
}
// node_modules/agents/dist/stream-accumulator-C2MH_cMg.js
function si(e) {
	if (typeof e == "object" && e && !Array.isArray(e)) return e;
}
var ci = class {
	constructor(e) {
		this._sawStart = !1, this._applied = 0, this.messageId = e.messageId, this._isContinuation = e.continuation ?? !1, this._continuationMessageNamed = this._isContinuation && (e.continuationMessageNamed ?? !1), this.parts = e.existingParts ? [...e.existingParts] : [], this.metadata = e.existingMetadata ? { ...e.existingMetadata } : void 0, this._pendingContinuationChunks = this._isContinuation && e.existingParts === void 0 && e.existingMetadata === void 0 ? [] : null;
	}
	get isFragment() {
		return !this._isContinuation && !this._sawStart && this._applied > 0;
	}
	get awaitsSeed() {
		return this._pendingContinuationChunks !== null;
	}
	applyChunk(e) {
		this._applied++, this._pendingContinuationChunks?.push(e);
		let t = function(e, t) {
			switch (t.type) {
				case "text-start": return yr(e, "text", t), !0;
				case "text-delta": {
					let n = F(e, "text", t.id);
					return n && n.type === "text" ? (n.text += t.delta ?? "", wr(n, t.providerMetadata)) : e.push({
						type: "text",
						text: t.delta ?? "",
						state: "streaming",
						...t.providerMetadata == null ? {} : { providerMetadata: t.providerMetadata }
					}), !0;
				}
				case "text-end": return br(e, "text", t), !0;
				case "reasoning-start": return yr(e, "reasoning", t), !0;
				case "reasoning-delta": {
					let n = F(e, "reasoning", t.id);
					return n && n.type === "reasoning" ? (n.text += t.delta ?? "", wr(n, t.providerMetadata)) : e.push({
						type: "reasoning",
						text: t.delta ?? "",
						state: "streaming",
						...t.providerMetadata == null ? {} : { providerMetadata: t.providerMetadata }
					}), !0;
				}
				case "reasoning-end": return br(e, "reasoning", t), !0;
				case "file": return e.push({
					type: "file",
					mediaType: t.mediaType,
					url: t.url,
					...typeof t.filename == "string" ? { filename: t.filename } : {},
					...t.providerMetadata == null ? {} : { providerMetadata: t.providerMetadata }
				}), !0;
				case "source-url": return e.push({
					type: "source-url",
					sourceId: t.sourceId,
					url: t.url,
					title: t.title,
					providerMetadata: t.providerMetadata
				}), !0;
				case "source-document": return e.push({
					type: "source-document",
					sourceId: t.sourceId,
					mediaType: t.mediaType,
					title: t.title,
					filename: t.filename,
					providerMetadata: t.providerMetadata
				}), !0;
				case "tool-input-start": return Cr(e, t.toolCallId) || e.push({
					type: `tool-${t.toolName}`,
					toolCallId: t.toolCallId,
					toolName: t.toolName,
					state: "input-streaming",
					input: void 0,
					...t.providerExecuted == null ? {} : { providerExecuted: t.providerExecuted },
					...t.providerMetadata == null ? {} : { callProviderMetadata: t.providerMetadata },
					...t.toolMetadata == null ? {} : { toolMetadata: t.toolMetadata },
					...t.title == null ? {} : { title: t.title }
				}), !0;
				case "tool-input-delta": {
					let n = Cr(e, t.toolCallId);
					return n && n.state === "input-streaming" && (typeof t.inputTextDelta == "string" && gr.set(n, (gr.get(n) ?? "") + t.inputTextDelta), t.input !== void 0 && (n.input = t.input, _r.add(n))), !0;
				}
				case "tool-input-available": {
					let n = Cr(e, t.toolCallId);
					return n ? n.state === "input-streaming" ? (n.state = "input-available", n.input = hr(t.input).input, t.providerExecuted != null && (n.providerExecuted = t.providerExecuted), t.providerMetadata != null && (n.callProviderMetadata = t.providerMetadata), t.toolMetadata != null && (n.toolMetadata = t.toolMetadata), t.title != null && (n.title = t.title), gr.delete(n), _r.delete(n)) : Sr(e, t) : e.push({
						type: `tool-${t.toolName}`,
						toolCallId: t.toolCallId,
						toolName: t.toolName,
						state: "input-available",
						input: hr(t.input).input,
						...t.providerExecuted == null ? {} : { providerExecuted: t.providerExecuted },
						...t.providerMetadata == null ? {} : { callProviderMetadata: t.providerMetadata },
						...t.toolMetadata == null ? {} : { toolMetadata: t.toolMetadata },
						...t.title == null ? {} : { title: t.title }
					}), !0;
				}
				case "tool-input-error": {
					let n = Cr(e, t.toolCallId);
					if (n) {
						if (n.state === "output-available" || n.state === "output-error" || n.state === "output-denied") return !0;
						n.state = "output-error", n.errorText = t.errorText, n.input = hr(t.input).input, t.providerExecuted != null && (n.providerExecuted = t.providerExecuted), t.providerMetadata != null && (n.callProviderMetadata = t.providerMetadata), t.toolMetadata != null && (n.toolMetadata = t.toolMetadata);
					} else e.push({
						type: `tool-${t.toolName}`,
						toolCallId: t.toolCallId,
						toolName: t.toolName,
						state: "output-error",
						input: hr(t.input).input,
						errorText: t.errorText,
						...t.providerExecuted == null ? {} : { providerExecuted: t.providerExecuted },
						...t.providerMetadata == null ? {} : { callProviderMetadata: t.providerMetadata },
						...t.toolMetadata == null ? {} : { toolMetadata: t.toolMetadata }
					});
					return !0;
				}
				case "tool-approval-request": {
					let n = Cr(e, t.toolCallId);
					if (n) {
						if (n.state === "approval-responded" || n.state === "output-available" || n.state === "output-error" || n.state === "output-denied") return !0;
						let e = gr.get(n);
						n.input === void 0 && e !== void 0 && (n.input = hr(e).input, _r.add(n)), gr.delete(n), n.state = "approval-requested", n.approval = {
							id: t.approvalId,
							...t.approvalDescriptor !== void 0 && { descriptor: t.approvalDescriptor }
						};
					}
					return !0;
				}
				case "tool-output-denied": {
					let n = Cr(e, t.toolCallId);
					if (n) {
						if (n.state === "output-available" || n.state === "output-error" || n.state === "output-denied" || n.state === "approval-responded") return !0;
						n.state = "output-denied";
					}
					return !0;
				}
				case "tool-output-available": {
					let n = Cr(e, t.toolCallId);
					if (n) {
						let e = n;
						e.state = "output-available", e.output = t.output, t.preliminary === void 0 ? delete e.preliminary : e.preliminary = t.preliminary;
					}
					return !0;
				}
				case "tool-output-error": {
					let n = Cr(e, t.toolCallId);
					if (n) {
						let e = n;
						e.state = "output-error", e.errorText = t.errorText, delete e.output, delete e.preliminary;
					}
					return !0;
				}
				case "step-start":
				case "start-step": return e.push({ type: "step-start" }), !0;
				case "steering-message": return t.id != null && Tr(e, t.type, t.id) || e.push({
					type: "steering-message",
					id: t.id,
					parts: t.parts
				}), !0;
				default:
					if (t.type.startsWith("data-")) {
						if (t.transient) return !0;
						if (t.id != null) {
							let n = Tr(e, t.type, t.id);
							if (n) return n.data = t.data, !0;
						}
						return e.push({
							type: t.type,
							...t.id != null && { id: t.id },
							data: t.data
						}), !0;
					}
					return !1;
			}
		}(this.parts, e);
		if (e.type === "tool-approval-request" && e.toolCallId) return {
			handled: t,
			action: {
				type: "tool-approval-request",
				toolCallId: e.toolCallId
			}
		};
		if ((e.type === "tool-output-available" || e.type === "tool-output-error") && e.toolCallId && !this.parts.some((t) => "toolCallId" in t && t.toolCallId === e.toolCallId)) return {
			handled: t,
			action: {
				type: "cross-message-tool-update",
				updateType: e.type === "tool-output-available" ? "output-available" : "output-error",
				toolCallId: e.toolCallId,
				output: e.output,
				errorText: e.errorText,
				preliminary: e.preliminary
			}
		};
		if (!t) switch (e.type) {
			case "start": {
				this._sawStart = !0, e.messageId != null && !this._isContinuation && (this.messageId = e.messageId);
				let t = si(e.messageMetadata);
				return t && (this.metadata = this.metadata ? {
					...this.metadata,
					...t
				} : { ...t }), {
					handled: !0,
					action: {
						type: "start",
						messageId: e.messageId,
						metadata: t
					}
				};
			}
			case "finish": {
				let t = si(e.messageMetadata);
				return t && (this.metadata = this.metadata ? {
					...this.metadata,
					...t
				} : { ...t }), {
					handled: !0,
					action: {
						type: "finish",
						finishReason: "finishReason" in e ? e.finishReason : void 0,
						metadata: t
					}
				};
			}
			case "message-metadata": {
				let t = si(e.messageMetadata);
				return t && (this.metadata = this.metadata ? {
					...this.metadata,
					...t
				} : { ...t }), {
					handled: !0,
					action: {
						type: "message-metadata",
						metadata: t ?? {}
					}
				};
			}
			case "finish-step": return { handled: !0 };
			case "error": return {
				handled: !0,
				action: {
					type: "error",
					error: e.errorText ?? JSON.stringify(e)
				}
			};
		}
		return { handled: t };
	}
	toMessage() {
		return {
			id: this.messageId,
			role: "assistant",
			parts: [...this.parts],
			...this.metadata != null && { metadata: this.metadata }
		};
	}
	mergeInto(e) {
		let t = e.findIndex((e) => e.id === this.messageId);
		if (t < 0 && this._isContinuation && !this._continuationMessageNamed) {
			for (let n = e.length - 1; n >= 0; n--) if (e[n].role === "assistant") {
				t = n;
				break;
			}
		}
		if (this._pendingContinuationChunks !== null) {
			let n = this._pendingContinuationChunks;
			this._pendingContinuationChunks = null, this.parts.splice(0, this.parts.length, ...t >= 0 ? e[t].parts : []);
			let r = t >= 0 ? si(e[t].metadata) : void 0;
			this.metadata = r ? { ...r } : void 0, t >= 0 && (this.messageId = e[t].id);
			for (let e of n) this.applyChunk(e);
		}
		let n = {
			id: t >= 0 ? e[t].id : this.messageId,
			role: "assistant",
			parts: [...this.parts],
			...this.metadata != null && { metadata: this.metadata }
		};
		if (t >= 0) {
			let r = [...e];
			return r[t] = n, r;
		}
		return [...e, n];
	}
}, 
// node_modules/agents/dist/reply-empty-CqDpRfJY.js
li = {
	IDLE: "idle",
	CONTINUATION_OWNED: "continuation-owned"
};
function ui(e, t) {
	var n;
	if (t === void 0) return e;
	let r = e.findIndex((e) => e.id === t);
	return r < 0 || !((n = e[r]).role === "assistant" && n.parts.every((e) => e.type === "step-start" || (e.type === "text" || e.type === "reasoning") && (typeof e.text != "string" || e.text.length === 0))) ? e : [...e.slice(0, r), ...e.slice(r + 1)];
}
// node_modules/agents/node_modules/nanoid/url-alphabet/index.js
var di = "useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict", 
// node_modules/agents/node_modules/nanoid/index.browser.js
fi = (e = 21) => {
	let t = "", n = crypto.getRandomValues(new Uint8Array(e |= 0));
	for (; e--;) t += di[n[e] & 63];
	return t;
}, 
// node_modules/agents/dist/ws-chat-transport-CAJayL2n.js
pi = class {
	constructor(e, t = (e) => {
		let t = setTimeout(e, 0);
		return () => clearTimeout(t);
	}) {
		this.controller = e, this.closeWindow = t, this.chunks = [], this.tailMergeKey = null;
	}
	get bufferedStartMessageId() {
		return this.startMessageId;
	}
	get isEmpty() {
		return this.chunks.length === 0;
	}
	push(e) {
		let t = function(e) {
			switch (e.type) {
				case "text-delta":
				case "reasoning-delta": return e.providerMetadata === void 0 ? `${e.type}\0${e.id}` : null;
				case "tool-input-delta": return `tool-input-delta\0${e.toolCallId}`;
				default: return null;
			}
		}(e), n = this.chunks[this.chunks.length - 1];
		n !== void 0 && t !== null && t === this.tailMergeKey ? function(e, t) {
			e.type === "tool-input-delta" && t.type === "tool-input-delta" ? e.inputTextDelta += t.inputTextDelta : e.type !== "text-delta" && e.type !== "reasoning-delta" || t.type !== "text-delta" && t.type !== "reasoning-delta" || (e.delta += t.delta);
		}(n, e) : (this.chunks.length === 0 && (this.cancelWindow = this.closeWindow(() => {
			this.cancelWindow = void 0, this.flush();
		})), e.type === "start" && (this.startMessageId = e.messageId), this.chunks.push(e), this.tailMergeKey = t);
	}
	discard() {
		this.cancelWindow?.(), this.cancelWindow = void 0, this.chunks = [], this.tailMergeKey = null, this.startMessageId = void 0;
	}
	flush() {
		if (this.cancelWindow?.(), this.cancelWindow = void 0, this.chunks.length === 0) return;
		let e = this.chunks;
		this.chunks = [], this.tailMergeKey = null, this.startMessageId = void 0;
		try {
			for (let t of e) this.controller.enqueue(t);
		} catch {}
	}
	enqueueNow(e) {
		this.controller.enqueue(e);
	}
	closeNow() {
		this.controller.close();
	}
	errorNow(e) {
		this.controller.error(e);
	}
};
function mi(e, t) {
	let n = t.replay !== !0 || t.done === !0 || t.replayComplete === !0, r = t.body?.trim(), i;
	if (!r) n && e.flush();
	else {
		try {
			i = JSON.parse(r);
		} catch {
			n && e.flush();
			return;
		}
		i.type === "start" && i.messageId === void 0 && typeof t.messageId == "string" && (i = {
			...i,
			messageId: t.messageId
		}), n ? (e.flush(), e.enqueueNow(i)) : (function(e, t, n) {
			return t.type === "start" && n.continuation !== !0 && t.messageId !== void 0 && t.messageId === e.bufferedStartMessageId;
		}(e, i, t) && e.discard(), e.push(i));
	}
}
function hi(e, t) {
	e.isEmpty ? e.errorNow(Error(t)) : (e.flush(), e.enqueueNow({
		errorText: t,
		type: "error"
	}), e.closeNow());
}
var gi = 32, _i = class {
	constructor() {
		this.applied = /* @__PURE__ */ new Map();
	}
	record(e, t) {
		if (t === void 0) return;
		let n = Math.max(t, this.applied.get(e) ?? -1);
		if (this.applied.delete(e), this.applied.set(e, n), this.applied.size > gi) {
			let e = this.applied.keys().next().value;
			e !== void 0 && this.applied.delete(e);
		}
	}
	isAppliedReplay(e, t) {
		return t.replay === !0 && t.continuation === !0 && t.seq !== void 0 && t.seq <= (this.applied.get(e) ?? -1);
	}
	forget(e) {
		this.applied.delete(e);
	}
	clear() {
		this.applied.clear();
	}
}, vi = class {
	constructor(e, t) {
		this.ledger = e, this.requestId = t, this.openParts = /* @__PURE__ */ new Map();
	}
	frames(e) {
		if (this.ledger.isAppliedReplay(this.requestId, e)) return this.trackOpenPart(e.body), e.body?.trim() ? [{
			...e,
			body: ""
		}] : [e];
		if (this.ledger.record(this.requestId, e.seq), this.openParts.size === 0 || !e.body?.trim()) return [e];
		let t = [...this.openParts.values()].map((t) => ({
			...e,
			body: t,
			seq: void 0
		}));
		return this.openParts.clear(), [...t, e];
	}
	trackOpenPart(e) {
		let t;
		try {
			t = JSON.parse(e ?? "");
		} catch {
			return;
		}
		switch (t.type) {
			case "text-start":
			case "reasoning-start":
				this.openParts.set(`${t.type}:${t.id}`, e ?? "");
				break;
			case "text-end":
				this.openParts.delete(`text-start:${t.id}`);
				break;
			case "reasoning-end":
				this.openParts.delete(`reasoning-start:${t.id}`);
				break;
			case "tool-input-start":
				this.openParts.set(`tool:${t.toolCallId}`, e ?? "");
				break;
			case "tool-input-available":
			case "tool-input-error": this.openParts.delete(`tool:${t.toolCallId}`);
		}
	}
}, yi = 5e3, bi = 6e4, xi = "WebSocket closed mid-stream";
function Si(e, t) {
	t?.flush(), e.enqueue({
		type: "error",
		errorText: xi
	}), e.close();
}
var Ci = class {
	constructor(e) {
		this._pendingServerTurnId = null, this._resumeResolver = null, this.appliedChunks = new _i(), this._resumeNoneResolver = null, this._onStreamPending = null, this._retryResumeProbe = null, this._expectToolContinuation = !1, this._abortToolContinuation = null, this._activeServerTurnId = null, this._cancelAttachedStream = null, this._detachResumeStream = null, this.agent = e.agent, this.prepareBody = e.prepareBody, this.activeRequestIds = e.activeRequestIds, this.cancelOnClientAbort = e.cancelOnClientAbort ?? !1, this.onRequestBuffered = e.onRequestBuffered, this.onPendingServerTurnChange = e.onPendingServerTurnChange;
	}
	setAgent(e) {
		this.agent !== e && (this.resetResumeState(), this.agent = e);
	}
	setCancelOnClientAbort(e) {
		this.cancelOnClientAbort = e;
	}
	cancelActiveServerTurn() {
		let e = this._pendingServerTurnId, t = this._activeServerTurnId, n = /* @__PURE__ */ new Set([e, t]);
		n.delete(null);
		for (let e of n) e && this.sendCancelFrame(e);
		e && this.cancelPendingResume(), t && (this._cancelAttachedStream?.(), this.clearActiveServerTurn(t));
		let r = n.size > 0, i = this.abortActiveToolContinuation();
		return r || i;
	}
	get activeServerTurnId() {
		return this._activeServerTurnId;
	}
	resumeRequestIds() {
		let e = this._activeServerTurnId;
		return e === null ? {} : { requestIds: [e] };
	}
	get pendingServerTurnId() {
		return this._pendingServerTurnId;
	}
	setPendingServerTurn(e) {
		this._pendingServerTurnId !== e && (this._pendingServerTurnId = e, this.onPendingServerTurnChange?.(e));
	}
	sendCancelFrame(e) {
		try {
			this.agent.send(JSON.stringify({
				id: e,
				type: "cf_agent_chat_request_cancel"
			}));
		} catch {}
	}
	setActiveServerTurn(e, t) {
		this._activeServerTurnId = e, this._cancelAttachedStream = t;
	}
	clearActiveServerTurn(e) {
		this._activeServerTurnId === e && (this._activeServerTurnId = null, this._cancelAttachedStream = null);
	}
	expectToolContinuation() {
		this._expectToolContinuation = !0;
	}
	abortActiveToolContinuation() {
		return this._abortToolContinuation?.() ?? !1;
	}
	isAwaitingResume() {
		return this._resumeResolver !== null || this._resumeNoneResolver !== null;
	}
	cancelPendingResume() {
		let e = this._resumeNoneResolver;
		return e ? e({}) : !1;
	}
	resetResumeState() {
		this._expectToolContinuation = !1, this.cancelPendingResume(), this._detachResumeStream?.();
	}
	retryPendingResume() {
		let e = this._retryResumeProbe;
		return e ? (e(), !0) : !1;
	}
	handleStreamResuming(e) {
		return this._resumeResolver ? (this._resumeResolver(e), !0) : !1;
	}
	handleStreamResumeNone(e = {}) {
		return this._resumeNoneResolver ? this._resumeNoneResolver(e) : !1;
	}
	handleStreamPending(e = {}) {
		return this._onStreamPending ? (this._onStreamPending(e), !0) : !1;
	}
	handleServerTurnCompleted(e) {
		this.clearActiveServerTurn(e);
	}
	observeServerTurn(e) {
		this.setActiveServerTurn(e, null);
	}
	async sendMessages(e) {
		let t = fi(8), n = new AbortController(), r = !1, i = !1, a = {};
		this.prepareBody && (a = await this.prepareBody({
			messages: e.messages,
			trigger: e.trigger,
			messageId: e.messageId
		})), e.body && (a = {
			...a,
			...e.body
		});
		let o = JSON.stringify({
			messages: e.messages,
			trigger: e.trigger,
			...a
		});
		this.activeRequestIds?.add(t);
		let s = this.agent, c = this.activeRequestIds, l = (e, i = !1, a = !0) => {
			if (!r) {
				r = !0, a && this.clearActiveServerTurn(t);
				try {
					e();
				} catch {}
				i || c?.delete(t), n.abort();
			}
		}, u = /* @__PURE__ */ Error("Aborted");
		u.name = "AbortError", this.setActiveServerTurn(t, () => !r && (l(() => f.error(u), !0), !0));
		let d = () => {
			r || (this.cancelOnClientAbort ? (i && this.sendCancelFrame(t), l(() => f.error(u), i)) : l(() => f.error(u), !1, !i));
		}, f, p = new ReadableStream({
			start(e) {
				f = e, s.addEventListener("message", (n) => {
					try {
						let r = JSON.parse(n.data);
						if (r.type !== "cf_agent_use_chat_response" || r.id !== t) return;
						if (r.error) {
							l(() => e.error(Error(r.body || "Stream error")));
							return;
						}
						if (r.body?.trim()) try {
							let t = JSON.parse(r.body);
							e.enqueue(t);
						} catch {}
						r.done && l(() => e.close(), !1, r.outcome !== "recovering");
					} catch {}
				}, { signal: n.signal }), s.addEventListener("close", () => {
					l(() => Si(e), !1, !1);
				}, { signal: n.signal });
			},
			cancel() {
				d();
			}
		});
		if (e.abortSignal && (e.abortSignal.addEventListener("abort", d, { once: !0 }), e.abortSignal.aborted && d()), r) return p;
		if (i = !0, s.send(JSON.stringify({
			id: t,
			init: {
				method: "POST",
				body: o
			},
			type: "cf_agent_use_chat_request"
		})) === !1 && e.trigger === "submit-message") {
			let t = [...e.messages].reverse().find((e) => e.role === "user");
			this.onRequestBuffered?.(t?.id);
		}
		return p;
	}
	async reconnectToStream(e) {
		if (e.abortSignal?.aborted || this.isAwaitingResume()) return null;
		if (this._expectToolContinuation) return this._expectToolContinuation = !1, this._createToolContinuationStream();
		let t = this.activeRequestIds, n = fi(8);
		return new Promise((r) => {
			let i = !1, a, o = null, s = null, c = null, l = null, u = () => {
				o && this._resumeResolver === o && (this._resumeResolver = null), s && this._resumeNoneResolver === s && (this._resumeNoneResolver = null), c && this._onStreamPending === c && (this._onStreamPending = null), l && this._retryResumeProbe === l && (this._retryResumeProbe = null);
			}, d = (t) => {
				i || (i = !0, u(), this.setPendingServerTurn(null), e.abortSignal?.removeEventListener("abort", f), a && clearTimeout(a), r(t));
			}, f = () => d(null), p = (e) => {
				a && clearTimeout(a), a = setTimeout(() => d(null), e);
			};
			c = (e) => {
				i || (e.id && this.setPendingServerTurn(e.id), p(bi));
			}, s = (e) => e.probeId && e.probeId !== n ? !1 : (d(null), !0), o = (e) => {
				let n = e.id;
				t?.add(n);
				let r = this._createResumeStream(n);
				this.agent.send(JSON.stringify({
					type: "cf_agent_stream_resume_ack",
					id: n
				})), d(r);
			}, l = () => {
				if (!i) {
					p(yi);
					try {
						this.agent.send(JSON.stringify({
							type: "cf_agent_stream_resume_request",
							probeId: n,
							...this.resumeRequestIds()
						}));
					} catch {}
				}
			}, this._onStreamPending = c, this._resumeNoneResolver = s, this._resumeResolver = o, this._retryResumeProbe = l, e.abortSignal?.addEventListener("abort", f, { once: !0 }), l();
		});
	}
	_createToolContinuationStream() {
		let e = this.agent, t = this.activeRequestIds, n = new AbortController(), r = /* @__PURE__ */ Error("Aborted");
		r.name = "AbortError";
		let i = !1, a = null, o = null, s = null, c = fi(8), l = null, u = null, d = null, f = null, p = null, m = null, h = () => {
			l && this._resumeResolver === l && (this._resumeResolver = null), u && this._resumeNoneResolver === u && (this._resumeNoneResolver = null), d && this._onStreamPending === d && (this._onStreamPending = null), f && this._retryResumeProbe === f && (this._retryResumeProbe = null);
		}, g = (e, r = !1) => {
			if (!i) {
				i = !0, this._abortToolContinuation === p && (this._abortToolContinuation = null), this._detachResumeStream === m && (this._detachResumeStream = null), h();
				try {
					e();
				} catch {}
				a && !r && t?.delete(a), n.abort();
			}
		}, _ = this;
		return p = () => {
			if (i) return !1;
			if (a === null) {
				try {
					e.send(JSON.stringify({
						type: "cf_agent_chat_request_cancel",
						continuation: !0
					}));
				} catch {}
				return g(() => o?.error(r)), !0;
			}
			try {
				e.send(JSON.stringify({
					type: "cf_agent_chat_request_cancel",
					id: a
				}));
			} catch {}
			return g(() => o?.error(r), !0), !0;
		}, this._abortToolContinuation = p, m = () => !i && (g(() => {
			s?.flush(), o?.close();
		}), !0), this._detachResumeStream = m, new ReadableStream({
			start(r) {
				o = r;
				let p = new pi(r);
				s = p;
				let m = null, v, y = (e) => {
					v && clearTimeout(v), v = setTimeout(() => g(() => r.close()), e);
				}, b = (e) => e.probeId && e.probeId !== c ? !1 : (g(() => r.close()), !0), ee = (n) => {
					a || (a = n.id, t?.add(a), h(), v && clearTimeout(v), e.send(JSON.stringify({
						type: "cf_agent_stream_resume_ack",
						id: a
					})));
				}, te = () => {
					i || y(bi);
				}, ne = () => {
					if (!(i || a !== null)) {
						y(yi);
						try {
							_.agent.send(JSON.stringify({
								type: "cf_agent_stream_resume_request",
								probeId: c,
								..._.resumeRequestIds()
							}));
						} catch {}
					}
				};
				l = ee, u = b, d = te, f = ne, _._resumeResolver = ee, _._resumeNoneResolver = b, _._onStreamPending = te, _._retryResumeProbe = ne, e.addEventListener("message", (e) => {
					if (!i) try {
						let t = JSON.parse(e.data);
						if (t.type !== "cf_agent_use_chat_response" || a == null || t.id !== a) return;
						if (t.error) {
							_.appliedChunks.forget(a), g(() => hi(p, t.body || "Stream error"));
							return;
						}
						m ??= new vi(_.appliedChunks, a);
						for (let e of m.frames(t)) mi(p, e);
						t.done && (_.appliedChunks.forget(a), g(() => r.close()));
					} catch {}
				}, { signal: n.signal }), e.addEventListener("close", () => g(() => a === null ? r.close() : Si(r, p)), { signal: n.signal }), ne();
			},
			cancel() {
				a && _.cancelOnClientAbort ? (_.sendCancelFrame(a), g(() => {}, !0)) : g(() => {});
			}
		});
	}
	_createResumeStream(e) {
		let t = this.agent, n = this.activeRequestIds, r = new AbortController(), i = /* @__PURE__ */ Error("Aborted");
		i.name = "AbortError";
		let a = !1, o = null, s = (t, i = !1, s = !0) => {
			if (!a) {
				a = !0, s && this.clearActiveServerTurn(e), this._detachResumeStream === o && (this._detachResumeStream = null);
				try {
					t();
				} catch {}
				i || n?.delete(e), r.abort();
			}
		}, c = null, l = null;
		this.setActiveServerTurn(e, () => !a && (s(() => c?.error(i), !0), !0));
		let u = this;
		return o = () => !a && (s(() => {
			l?.flush(), c?.close();
		}), !0), this._detachResumeStream = o, new ReadableStream({
			start(n) {
				c = n;
				let i = new pi(n);
				l = i;
				let o = new vi(u.appliedChunks, e);
				t.addEventListener("message", (t) => {
					if (!a) try {
						let r = JSON.parse(t.data);
						if (r.type !== "cf_agent_use_chat_response" || r.id !== e) return;
						if (r.error) {
							u.appliedChunks.forget(e), s(() => hi(i, r.body || "Stream error"));
							return;
						}
						for (let e of o.frames(r)) mi(i, e);
						r.done && (u.appliedChunks.forget(e), s(() => n.close(), !1, r.outcome !== "recovering"));
					} catch {}
				}, { signal: r.signal }), t.addEventListener("close", () => {
					s(() => Si(n, i), !1, !1);
				}, { signal: r.signal });
			},
			cancel() {
				u.cancelOnClientAbort ? (u.sendCancelFrame(e), s(() => {}, !0)) : s(() => {}, !1, !1);
			}
		});
	}
}, 
// node_modules/@ai-sdk/provider/dist/index.js
wi = "vercel.ai.error", Ti = Symbol.for(wi), Ei = class e extends Error {
	constructor({ name: e, message: t, cause: n }) {
		super(t), this[Ti] = !0, this.name = e, this.cause = n;
	}
	static isInstance(t) {
		return e.hasMarker(t, wi);
	}
	static hasMarker(e, t) {
		let n = Symbol.for(t);
		return typeof e == "object" && !!e && n in e && typeof e[n] == "boolean" && e[n] === !0;
	}
}, ea = "AI_APICallError", ta = `vercel.ai.error.${ea}`, na = Symbol.for(ta), ra = class extends Ei {
	constructor({ message: e, url: t, requestBodyValues: n, statusCode: r, responseHeaders: i, responseBody: a, cause: o, isRetryable: s = r != null && (r === 408 || r === 409 || r === 429 || r >= 500), data: c }) {
		super({
			name: ea,
			message: e,
			cause: o
		}), this[na] = !0, this.url = t, this.requestBodyValues = n, this.statusCode = r, this.responseHeaders = i, this.responseBody = a, this.isRetryable = s, this.data = c;
	}
	static isInstance(e) {
		return Ei.hasMarker(e, ta);
	}
}, ia = "AI_EmptyResponseBodyError", aa = `vercel.ai.error.${ia}`, oa = Symbol.for(aa), sa = class extends Ei {
	constructor({ message: e = "Empty response body" } = {}) {
		super({
			name: ia,
			message: e
		}), this[oa] = !0;
	}
	static isInstance(e) {
		return Ei.hasMarker(e, aa);
	}
};
function ca(e) {
	return e == null ? "unknown error" : typeof e == "string" ? e : e instanceof Error ? e.toString() : JSON.stringify(e);
}
var la = "AI_InvalidArgumentError", ua = `vercel.ai.error.${la}`, da = Symbol.for(ua), fa = class extends Ei {
	constructor({ message: e, cause: t, argument: n }) {
		super({
			name: la,
			message: e,
			cause: t
		}), this[da] = !0, this.argument = n;
	}
	static isInstance(e) {
		return Ei.hasMarker(e, ua);
	}
}, pa = "AI_JSONParseError", ma = `vercel.ai.error.${pa}`, ha = Symbol.for(ma), ga = class extends Ei {
	constructor({ text: e, cause: t }) {
		super({
			name: pa,
			message: `JSON parsing failed: Text: ${e}.
Error message: ${ca(t)}`,
			cause: t
		}), this[ha] = !0, this.text = e;
	}
	static isInstance(e) {
		return Ei.hasMarker(e, ma);
	}
}, _a = "AI_TypeValidationError", va = `vercel.ai.error.${_a}`, ya = Symbol.for(va), ba = class e extends Ei {
	constructor({ value: e, cause: t, context: n }) {
		let r = "Type validation failed";
		if (n?.field && (r += ` for ${n.field}`), n?.entityName || n?.entityId) {
			r += " (";
			let e = [];
			n.entityName && e.push(n.entityName), n.entityId && e.push(`id: "${n.entityId}"`), r += e.join(", "), r += ")";
		}
		super({
			name: _a,
			message: `${r}: Value: ${JSON.stringify(e)}.
Error message: ${ca(t)}`,
			cause: t
		}), this[ya] = !0, this.value = e, this.context = n;
	}
	static isInstance(e) {
		return Ei.hasMarker(e, va);
	}
	static wrap({ value: t, cause: n, context: r }) {
		return e.isInstance(n) && n.value === t && n.context?.field === r?.field && n.context?.entityName === r?.entityName && n.context?.entityId === r?.entityId ? n : new e({
			value: t,
			cause: n,
			context: r
		});
	}
}, xa = "AI_UnsupportedFunctionalityError", Sa = `vercel.ai.error.${xa}`, Ca = Symbol.for(Sa), wa = class extends Ei {
	constructor({ functionality: e, message: t = `'${e}' functionality not supported.` }) {
		super({
			name: xa,
			message: t
		}), this[Ca] = !0, this.functionality = e;
	}
	static isInstance(e) {
		return Ei.hasMarker(e, Sa);
	}
};
new TextDecoder();
var { btoa: Ta, atob: Ea } = globalThis;
Object.getOwnPropertyDescriptor(Object.getPrototypeOf(Uint8Array.prototype), Symbol.toStringTag).get, Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "byteLength").get;
function eo(e) {
	if (e == null) return {};
	let t = {};
	if (e instanceof Headers) e.forEach((e, n) => {
		t[n.toLowerCase()] = e;
	});
	else {
		Array.isArray(e) || (e = Object.entries(e));
		for (let [n, r] of e) r != null && (t[n.toLowerCase()] = r);
	}
	return t;
}
var to = ({ prefix: e, size: t = 16, alphabet: n = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz", separator: r = "-" } = {}) => {
	let i = () => {
		let e = n.length, r = Array(t);
		for (let i = 0; i < t; i++) r[i] = n[Math.random() * e | 0];
		return r.join("");
	};
	if (e == null) return i;
	if (n.includes(r)) throw new fa({
		argument: "separator",
		message: `The separator "${r}" must not be part of the alphabet "${n}".`
	});
	return () => `${e}${r}${i()}`;
}, no, ro = () => (no ??= to(), no()), io = /"(?:_|\\u005[Ff])(?:_|\\u005[Ff])(?:p|\\u0070)(?:r|\\u0072)(?:o|\\u006[Ff])(?:t|\\u0074)(?:o|\\u006[Ff])(?:_|\\u005[Ff])(?:_|\\u005[Ff])"\s*:/, ao = /"(?:c|\\u0063)(?:o|\\u006[Ff])(?:n|\\u006[Ee])(?:s|\\u0073)(?:t|\\u0074)(?:r|\\u0072)(?:u|\\u0075)(?:c|\\u0063)(?:t|\\u0074)(?:o|\\u006[Ff])(?:r|\\u0072)"\s*:/;
function oo(e) {
	let t = JSON.parse(e);
	return typeof t != "object" || !t || io.test(e) === !1 && ao.test(e) === !1 ? t : function(e) {
		let t = [e];
		for (; t.length;) {
			let e = t;
			t = [];
			for (let n of e) {
				if (Object.prototype.hasOwnProperty.call(n, "__proto__") || Object.prototype.hasOwnProperty.call(n, "constructor") && n.constructor !== null && typeof n.constructor == "object" && Object.prototype.hasOwnProperty.call(n.constructor, "prototype")) throw SyntaxError("Object contains forbidden prototype property");
				for (let e in n) {
					let r = n[e];
					r && typeof r == "object" && t.push(r);
				}
			}
		}
		return e;
	}(t);
}
function so(e) {
	let { stackTraceLimit: t } = Error;
	try {
		Error.stackTraceLimit = 0;
	} catch {
		return oo(e);
	}
	try {
		return oo(e);
	} finally {
		Error.stackTraceLimit = t;
	}
}
async function co(e) {
	return typeof e == "function" && (e = e()), e;
}
// node_modules/zod/v4/core/util.js
function lo(e) {
	let t = Object.values(e).filter((e) => typeof e == "number");
	return Object.entries(e).filter(([e, n]) => t.indexOf(+e) === -1).map(([e, t]) => t);
}
function uo(e, t = "|") {
	return e.map((e) => So(e)).join(t);
}
function fo(e, t) {
	return typeof t == "bigint" ? t.toString() : t;
}
var po = class {
	constructor(e) {
		this._getter = e, this._value = void 0;
	}
	get value() {
		let e = this._getter;
		return e !== void 0 && (this._value = e(), this._getter = void 0), this._value;
	}
};
function mo(e) {
	return new po(e);
}
function ho(e) {
	let t = +!!e.startsWith("^"), n = e.endsWith("$") ? e.length - 1 : e.length;
	return e.slice(t, n);
}
function go(e, t, n) {
	Object.defineProperty(e, t, {
		value: n,
		writable: !0,
		enumerable: !0,
		configurable: !0
	});
}
var _o = "captureStackTrace" in Error ? Error.captureStackTrace : (...e) => {};
function vo(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var yo = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function bo(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function xo(e) {
	let t = e;
	if (!t) return {};
	if (typeof t == "string") return { error: () => t };
	if (t?.message !== void 0) {
		if (t?.error !== void 0) throw Error("Cannot specify both `message` and `error` params");
		t.error = t.message;
	}
	return delete t.message, typeof t.error == "string" ? {
		...t,
		error: () => t.error
	} : t;
}
function So(e) {
	return typeof e == "bigint" ? e.toString() + "n" : typeof e == "string" ? `"${e}"` : `${e}`;
}
var Co = {
	safeint: [-(2 ** 53 - 1), 2 ** 53 - 1],
	int32: [-0x80000000, 0x7fffffff],
	uint32: [0, 0xffffffff],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
};
function wo(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
	return !1;
}
function To(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
	return !1;
}
function Eo(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function es(e) {
	return typeof e == "string" ? e : e?.message;
}
function ts(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = n._zod.def;
		if (!/_(length|size)$|_equals$/.test(e.check)) break;
		let r = e.maximum ?? e.length ?? e.size;
		r >= 0 && t.push([r, n]);
	}
	return t;
}
function ns(e, t, n) {
	var r;
	for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function rs(e, t, n) {
	var r;
	let i = e.inst?._zod?.traits;
	i?.has("$ZodType") && (i.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : es(e.inst?._zod.def?.error?.(e)) ?? es(a?.(e)) ?? es(t?.error?.(e)) ?? es(n.customError?.(e)) ?? es(n.localeError?.(e)) ?? "Invalid input", s = {};
	for (let t of Object.keys(e)) t !== "inst" && t !== "schema" && t !== "continue" && t !== "input" && t !== "__proto__" && (s[t] = e[t]);
	return s.path ??= [], s.message = o, t?.reportInput && (s.input = e.input), s;
}
function is(e) {
	let t = typeof e;
	switch (t) {
		case "number": return Number.isNaN(e) ? "nan" : "number";
		case "object":
			if (e === null) return "null";
			if (Array.isArray(e)) return "array";
			if (e && Object.getPrototypeOf(e) !== Object.prototype && "constructor" in e && e.constructor) return e.constructor.name;
	}
	return t;
}
function as(...e) {
	let [t, n, r] = e;
	return typeof t == "string" ? {
		message: t,
		code: "custom",
		input: n,
		inst: r
	} : { ...t };
}
function os(e, t, n, r = !0) {
	return Object.defineProperty(e, t, {
		configurable: !0,
		writable: !0,
		enumerable: r,
		value: n
	}), n;
}
function ss(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		get() {
			return this == null ? n : os(this, t, n.bind(this));
		},
		set(e) {
			os(this, t, e);
		}
	});
}
var cs, ls = !1, us = {
	configurable: !0,
	get() {
		ls = !0;
	}
};
function ds(e, t, n) {
	let r = Object.getPrototypeOf(e._zod);
	t in r && cs !== e._zod ? cs = void 0 : (cs = e._zod, Object.defineProperty(r, t, {
		configurable: !0,
		get() {
			Object.defineProperty(this, t, us);
			let e = ls;
			ls = !1;
			try {
				let r = n(this);
				return ls ? delete this[t] : Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					value: r
				}), ls ||= e, r;
			} catch (n) {
				throw delete this[t], ls ||= e, n;
			}
		},
		set(e) {
			Object.defineProperty(this, t, {
				configurable: !0,
				writable: !0,
				value: e
			});
		}
	}));
}
// node_modules/zod/v4/core/core.js
var fs, ps = /*@__PURE__*/ Object.freeze({ status: "aborted" }), ms = {
	value: void 0,
	enumerable: !1
}, hs = "captureStackTrace" in Error ? Error : null;
/*@__NO_SIDE_EFFECTS__*/
function L(e, t, n, r) {
	function i(e) {
		this.def = e, this.constr = u, this.traits = /* @__PURE__ */ new Set();
	}
	i.prototype = {};
	let a = n, o = a && /* @__PURE__ */ new WeakSet();
	function s(n, r) {
		if (!n._zod) {
			ms.value = new i(r);
			try {
				Object.defineProperty(n, "_zod", ms);
			} finally {
				ms.value = void 0;
			}
		} else if (n._zod.traits.has(e)) return;
		if (n._zod.traits.add(e), t(n, r), o) {
			let e = Object.getPrototypeOf(n), t = n._zod.constr.prototype, r = e;
			for (; r && r !== t;) r = Object.getPrototypeOf(r);
			let i = r ?? e;
			o.has(i) || (o.add(i), function(e, t) {
				for (let n in t) {
					let r = Object.getOwnPropertyDescriptor(t, n);
					r.get ? Object.defineProperty(e, n, {
						...r,
						enumerable: !1
					}) : ss(e, n, r.value);
				}
			}(i, a));
		}
		let s = u.prototype;
		for (let e in s) Object.prototype.hasOwnProperty.call(s, e) && (e in n || (n[e] = s[e].bind(n)));
	}
	let c = r?.Parent ?? Object;
	class l extends c {}
	function u(e) {
		let t = r?.Parent ? function(e) {
			let t = hs;
			if (t) {
				let n = t.stackTraceLimit;
				if (typeof n == "number") {
					try {
						t.stackTraceLimit = 0;
					} catch {
						return hs = null, new e();
					}
					try {
						return new e();
					} finally {
						t.stackTraceLimit = n;
					}
				}
			}
			return new e();
		}(l) : this;
		s(t, e);
		let n = t._zod.deferred;
		if (n) {
			for (let e of n) e();
			t._zod.deferred = void 0;
		}
		let i = globalThis.__zod_globalConfig?.postProcessor;
		return i && i(t), t;
	}
	return Object.defineProperty(l, "name", { value: e }), Object.defineProperty(u, "init", { value: s }), Object.defineProperty(u, Symbol.hasInstance, { value: (t) => r?.Parent && t instanceof r.Parent ? !0 : t?._zod?.traits?.has(e) }), Object.defineProperty(u, "name", { value: e }), u;
}
var gs = class extends Error {
	constructor() {
		super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
	}
}, _s = class extends Error {
	constructor(e) {
		super(`Encountered unidirectional transform during encode: ${e}`), this.name = "ZodEncodeError";
	}
};
(fs = globalThis).__zod_globalConfig ?? (fs.__zod_globalConfig = {});
var vs = globalThis.__zod_globalConfig;
function ys(e) {
	return e && Object.assign(vs, e), vs;
}
var bs = {
	get: 
	// node_modules/zod/v4/core/errors.js
	function() {
		let e = this._zod;
		return e.message ??= JSON.stringify(e.def, fo, 2), e.message;
	},
	set: function(e) {
		this._zod.message = e;
	},
	enumerable: !0,
	configurable: !0
}, xs = {
	value: void 0,
	enumerable: !1
}, Ss = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), Cs = (e, t) => {
	e.name = "$ZodError", xs.value = t, Object.defineProperty(e, "issues", xs), xs.value = void 0, Object.defineProperty(e, "message", bs);
	let n = Object.getPrototypeOf(e);
	Ss.has(n) || (Ss.add(n), Object.defineProperty(n, "toString", {
		configurable: !0,
		enumerable: !1,
		get() {
			let e = () => this.message;
			return Object.defineProperty(this, "toString", {
				value: e,
				configurable: !0,
				writable: !0
			}), e;
		},
		set(e) {
			Object.defineProperty(this, "toString", {
				value: e,
				configurable: !0,
				writable: !0
			});
		}
	}));
}, ws = /* @__PURE__ */ L("$ZodError", Cs), Ts = /* @__PURE__ */ L("$ZodError", Cs, void 0, { Parent: Error });
function Es(e, t, n) {
	return Object.prototype.hasOwnProperty.call(e, t) || (t === "__proto__" ? Object.defineProperty(e, t, {
		value: n(),
		writable: !0,
		enumerable: !0,
		configurable: !0
	}) : e[t] = n()), e[t];
}
function ec(e, t = (e) => e.message) {
	let n = {}, r = [];
	for (let i of e.issues) i.path.length > 0 ? Es(n, i.path[0], () => []).push(t(i)) : r.push(t(i));
	return {
		formErrors: r,
		fieldErrors: n
	};
}
function tc(e, t = (e) => e.message) {
	let n = { _errors: [] }, r = (e, i = []) => {
		for (let a of e.issues) if (a.code === "invalid_union" && a.errors.length) a.errors.map((e) => r({ issues: e }, [...i, ...a.path]));
		else if (a.code === "invalid_key") r({ issues: a.issues }, [...i, ...a.path]);
		else if (a.code === "invalid_element") r({ issues: a.issues }, [...i, ...a.path]);
		else {
			let e = [...i, ...a.path];
			if (e.length === 0) n._errors.push(t(a));
			else {
				let r = n, i = 0;
				for (; i < e.length;) {
					let n = e[i], o = i === e.length - 1;
					if (n === "_errors") {
						o && r._errors.push(t(a)), i++;
						continue;
					}
					Object.prototype.hasOwnProperty.call(r, n) || Object.defineProperty(r, n, {
						value: { _errors: [] },
						enumerable: !0,
						writable: !0,
						configurable: !0
					});
					let s = r[n];
					o && s._errors.push(t(a)), r = s, i++;
				}
			}
		}
	};
	return r(e), n;
}
var nc = /* @__PURE__*/ ((e) => {
	let t = (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !1
		} : { async: !1 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise) throw new gs();
		if (s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => rs(e, o, ys())));
			throw _o(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
})(Ts), rc = /* @__PURE__*/ ((e) => {
	let t = async (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !0
		} : { async: !0 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise && (s = await s), s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => rs(e, o, ys())));
			throw _o(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
})(Ts), ic = /* @__PURE__*/ ((e) => (t, n, r) => {
	let i = r ? {
		...r,
		async: !1
	} : { async: !1 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	if (a instanceof Promise) throw new gs();
	return a.issues.length ? ac(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
})(Ts);
function ac(e, t, n) {
	let r;
	return {
		success: !1,
		get error() {
			return r || (r = new e(t.map((e) => rs(e, n, ys()))), n = t = void 0), r;
		},
		set error(e) {
			r = e, n = t = void 0;
		}
	};
}
var oc = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		async: !0
	} : { async: !0 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	return a instanceof Promise && (a = await a), a.issues.length ? ac(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
}, sc = /* @__PURE__*/ oc(Ts), 
// node_modules/zod/v4/core/regexes.js
cc = /^[\s\S]{0,}$/, lc = /^-?\d+(?:\.\d+)?$/, uc = /^(?:true|false)$/i, 
// node_modules/zod/v4/core/checks.js
dc = /*@__PURE__*/ L("$ZodCheck", (e, t) => {
	var n;
	e._zod ??= {}, e._zod.def = t, (n = e._zod).onattach ?? (n.onattach = []);
}), fc = {
	number: "number",
	bigint: "bigint",
	object: "date"
}, pc = /*@__PURE__*/ L("$ZodCheckGreaterThan", (e, t) => {
	dc.init(e, t);
	let n = fc[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value >= t.value : r.value > t.value) || r.issues.push({
			origin: fc[typeof r.value] ?? n,
			code: "too_small",
			minimum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), mc = /*@__PURE__*/ L("$ZodCheckNumberFormat", (e, t) => {
	dc.init(e, t), t.format = t.format || "float64";
	let n = t.format?.includes("int"), r = n ? "int" : "number", [i, a] = Co[t.format];
	e._zod.check = (o) => {
		let s = o.value;
		if (n) {
			if (!Number.isInteger(s)) {
				o.issues.push({
					expected: r,
					format: t.format,
					code: "invalid_type",
					continue: !1,
					input: s,
					inst: e
				});
				return;
			}
			if (!Number.isSafeInteger(s)) {
				s > 0 ? o.issues.push({
					input: s,
					code: "too_big",
					maximum: 2 ** 53 - 1,
					note: "Integers must be within the safe integer range.",
					inst: e,
					origin: r,
					inclusive: !0,
					continue: !t.abort
				}) : o.issues.push({
					input: s,
					code: "too_small",
					minimum: -(2 ** 53 - 1),
					note: "Integers must be within the safe integer range.",
					inst: e,
					origin: r,
					inclusive: !0,
					continue: !t.abort
				});
				return;
			}
		}
		s < i && o.issues.push({
			origin: "number",
			input: s,
			code: "too_small",
			minimum: i,
			inclusive: !0,
			inst: e,
			continue: !t.abort
		}), s > a && o.issues.push({
			origin: "number",
			input: s,
			code: "too_big",
			maximum: a,
			inclusive: !0,
			inst: e,
			continue: !t.abort
		});
	};
}), 
// node_modules/zod/v4/core/versions.js
hc = {
	major: 4,
	minor: 6,
	patch: 7
}, 
// node_modules/zod/v4/core/schemas.js
gc = /*@__PURE__*/ L("$ZodType", (e, t) => {
	var n;
	e ??= {}, e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = hc;
	let r = e._zod.def.checks, i = e._zod.traits.has("$ZodCheck") ? [e, ...r ?? []] : r?.length ? [...r] : [];
	for (let t of i) for (let n of t._zod.onattach) n(e);
	if (i.length === 0) (n = e._zod).deferred ?? (n.deferred = []), e._zod.deferred?.push(() => {
		e._zod.run = e._zod.parse;
	});
	else {
		let t = (t, n, r) => {
			if (t.memo) return t;
			let i = wo(t), a;
			for (let o of n) {
				if (o._zod.def.when) {
					if (To(t) || !o._zod.def.when(t)) continue;
				} else if (i) continue;
				let n = t.issues.length, s = o._zod.check(t);
				if (s instanceof Promise && r?.async === !1) throw new gs();
				if (a || s instanceof Promise) a = (a ?? Promise.resolve()).then(async () => {
					await s, t.issues.length !== n && (ns(t.issues, n, e), i ||= wo(t, n));
				});
				else {
					if (t.issues.length === n) continue;
					ns(t.issues, n, e), i ||= wo(t, n);
				}
			}
			return a ? a.then(() => t) : t;
		}, n = (n, r, a) => {
			if (wo(n)) return n.aborted = !0, n;
			let o = t(r, i, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new gs();
				return o.then((t) => e._zod.parse(t, a));
			}
			return e._zod.parse(o, a);
		};
		e._zod.run = (r, a) => {
			if (a.skipChecks) return e._zod.parse(r, a);
			if (a.direction === "backward") {
				let t = e._zod.parse({
					value: r.value,
					issues: []
				}, {
					...a,
					skipChecks: !0
				});
				return t instanceof Promise ? t.then((e) => n(e, r, a)) : n(t, r, a);
			}
			let o = e._zod.parse(r, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new gs();
				return o.then((e) => t(e, i, a));
			}
			return t(o, i, a);
		};
	}
}, {
	get "~standard"() {
		return function(e, t, n) {
			return os(e, t, n, !1);
		}(this, "~standard", function(e) {
			return {
				validate: (t) => {
					let n = { async: !1 };
					try {
						let r = e._zod.run({
							value: t,
							issues: []
						}, n);
						if (!(r instanceof Promise)) return _c(r, n);
					} catch {}
					return vc(e, t);
				},
				vendor: "zod",
				version: 1
			};
		}(this));
	},
	set "~standard"(e) {
		os(this, "~standard", e);
	}
}), _c = (e, t) => e.issues.length ? { issues: e.issues.map((e) => rs(e, t, ys())) } : { value: e.value };
async function vc(e, t) {
	let n = { async: !0 };
	return _c(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
var yc = /*@__PURE__*/ L("$ZodString", (e, t) => {
	gc.init(e, t), e._zod.pattern = t.pattern ?? cc, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = String(n.value);
		} catch {}
		return typeof n.value == "string" || n.issues.push({
			expected: "string",
			code: "invalid_type",
			input: n.value,
			inst: e
		}), n;
	};
}), bc = /*@__PURE__*/ L("$ZodNumber", (e, t) => {
	gc.init(e, t), e._zod.pattern = lc, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = Number(n.value);
		} catch {}
		let i = n.value;
		if (typeof i == "number" && !Number.isNaN(i) && Number.isFinite(i)) return n;
		let a = typeof i == "number" ? Number.isNaN(i) ? "NaN" : Number.isFinite(i) ? void 0 : String(i) : void 0;
		return n.issues.push({
			expected: "number",
			code: "invalid_type",
			input: i,
			inst: e,
			...a ? { received: a } : {}
		}), n;
	};
}), xc = /*@__PURE__*/ L("$ZodNumberFormat", (e, t) => {
	mc.init(e, t), bc.init(e, t);
}), Sc = /*@__PURE__*/ L("$ZodBoolean", (e, t) => {
	gc.init(e, t), e._zod.pattern = uc, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = !!n.value;
		} catch {}
		let i = n.value;
		return typeof i == "boolean" || n.issues.push({
			expected: "boolean",
			code: "invalid_type",
			input: i,
			inst: e
		}), n;
	};
}), Cc = /*@__PURE__*/ L("$ZodUnknown", (e, t) => {
	gc.init(e, t), e._zod.parse = (e) => e;
}), wc = (e) => Array.isArray(e) ? e.length : -1;
function Tc(e, t, n) {
	e.issues.length && t.issues.push(...Eo(n, e.issues)), t.value[n] = e.value;
}
var Ec = /*@__PURE__*/ L("$ZodArray", (e, t) => {
	gc.init(e, t);
	let n = vs.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!Array.isArray(a)) return r.issues.push({
			expected: "array",
			code: "invalid_type",
			input: a,
			inst: e
		}), r;
		r.value = n ? n.alloc(e, r, Array(a.length), i) : Array(a.length);
		let o = [], s = i?.abortEarly;
		for (let e = 0; e < a.length; e++) {
			let n = a[e], c = t.element._zod.run({
				value: n,
				issues: []
			}, i);
			if (c instanceof Promise) o.push(c.then((t) => Tc(t, r, e)));
			else if (Tc(c, r, e), s && c.issues.length !== 0 && wo(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, function(e, t) {
		let n = ts(e._zod.def.checks);
		if (!n.length) return;
		let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
		e._zod.parse = (n, a) => {
			let o = t(n.value);
			if (o > r && !a?.skipChecks && a?.direction !== "backward") {
				for (let [t, r] of ts(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
					let t = n.issues.length;
					return r._zod.check(n), n.issues[t].continue = !1, ns(n.issues, t, e), n;
				}
			}
			return i(n, a);
		};
	}(e, wc);
});
function el(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(...Eo(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var tl = [], nl = /*@__PURE__*/ L("$ZodObject", (e, t) => {
	gc.init(e, t);
	let n = Object.getOwnPropertyDescriptor(t, "shape"), r = n?.get ? n.get.raw : t.shape ?? {};
	if (r) {
		let e = () => {
			let n = { ...r };
			return Object.defineProperty(t, "shape", { value: n }), e.raw = n, n;
		};
		e.raw = r, Object.defineProperty(t, "shape", { get: e });
	}
	let i = mo(() => function(e) {
		let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : tl, i = r.length ? [...t, ...r] : t;
		for (let t of i) if (!e.shape?.[t]?._zod?.traits?.has("$ZodType")) throw Error(`Invalid element at key "${String(t)}": expected a Zod schema`);
		let a = function(e) {
			return Object.keys(e).filter((t) => e[t]._zod.optin !== void 0 && e[t]._zod.optout === "optional");
		}(e.shape);
		return {
			...e,
			allKeys: i,
			symbolKeys: r,
			keySet: new Set(t),
			numKeys: t.length,
			optionalKeys: new Set(a)
		};
	}(t));
	ds(e, "propValues", (e) => {
		let t = e.def.shape, n = {};
		for (let e in t) {
			let r = t[e]._zod;
			if (r.values) {
				Object.prototype.hasOwnProperty.call(n, e) || go(n, e, /* @__PURE__ */ new Set());
				for (let t of r.values) n[e].add(t);
				r.optin !== void 0 && n[e].add(void 0);
			}
		}
		return n;
	});
	let a = vo, o = t.catchall, s, c = vs.memoizer;
	c?.attach(e), e._zod.parse = (t, n) => {
		s ??= i.value;
		let r = t.value;
		if (!a(r)) return t.issues.push({
			expected: "object",
			code: "invalid_type",
			input: r,
			inst: e
		}), t;
		t.value = c ? c.alloc(e, t, {}, n) : {};
		let l = [], u = s.shape, d = n?.abortEarly, f = t.issues.length;
		for (let e of s.allKeys) {
			if (d && t.issues.length !== f) {
				if (wo(t, f)) break;
				f = t.issues.length;
			}
			if (e === "__proto__") continue;
			let i = u[e], a = i._zod.optin, o = i._zod.optout, s = i._zod.run({
				value: r[e],
				issues: []
			}, n);
			s instanceof Promise ? l.push(s.then((n) => el(n, t, e, r, a, o))) : el(s, t, e, r, a, o);
		}
		return o ? function(e, t, n, r, i, a, o) {
			let s = [], c = i.keySet, l = i.catchall._zod, u = l.def.type, d = l.optin, f = l.optout, p = 0;
			for (let i in t) {
				if (o && n.issues.length !== p) {
					if (wo(n, p)) break;
					p = n.issues.length;
				}
				if (c.has(i)) continue;
				if (i === "__proto__") {
					u === "never" && s.push(i);
					continue;
				}
				if (u === "never") {
					s.push(i);
					continue;
				}
				let a = l.run({
					value: t[i],
					issues: []
				}, r);
				a instanceof Promise ? e.push(a.then((e) => el(e, n, i, t, d, f))) : el(a, n, i, t, d, f);
			}
			return s.length && n.issues.push({
				code: "unrecognized_keys",
				keys: s,
				input: t,
				inst: a,
				continue: !0
			}), e.length ? Promise.all(e).then(() => n) : n;
		}(l, r, t, n, i.value, e, d === !0) : l.length ? Promise.all(l).then(() => t) : t;
	};
});
function rl(e, t, n, r) {
	for (let n of e) if (n.issues.length === 0) return t.value = n.value, t;
	let i = e.filter((e) => !wo(e));
	return i.length === 1 ? (t.value = i[0].value, i[0]) : (t.issues.push({
		code: "invalid_union",
		input: t.value,
		inst: n,
		errors: e.map((e) => e.issues.map((e) => rs(e, r, ys())))
	}), t);
}
var il = /*@__PURE__*/ L("$ZodUnion", (e, t) => {
	gc.init(e, t), ds(e, "optin", (e) => e.def.options.some((e) => e._zod.optin === "defaulted") ? "defaulted" : e.def.options.some((e) => e._zod.optin !== void 0) ? "optional" : void 0), ds(e, "optout", (e) => e.def.options.some((e) => e._zod.optout === "optional") ? "optional" : void 0), ds(e, "values", (e) => {
		if (e.def.options.every((e) => e._zod.values)) return new Set(e.def.options.flatMap((e) => Array.from(e._zod.values)));
	}), ds(e, "pattern", (e) => {
		if (e.def.options.every((e) => e._zod.pattern)) {
			let t = e.def.options.map((e) => e._zod.pattern);
			return RegExp(`^(${t.map((e) => ho(e.source)).join("|")})$`);
		}
	});
	let n = t.options.length === 1 ? t.options[0]._zod.run : null;
	e._zod.parse = (r, i) => {
		if (n) return n(r, i);
		let a = !1, o = [];
		for (let e of t.options) {
			let t = e._zod.run({
				value: r.value,
				issues: []
			}, i);
			if (t instanceof Promise) o.push(t), a = !0;
			else {
				if (t.issues.length === 0) return t;
				o.push(t);
			}
		}
		return a ? Promise.all(o).then((t) => rl(t, r, e, i)) : rl(o, r, e, i);
	};
}), al = /*@__PURE__*/ L("$ZodDiscriminatedUnion", (e, t) => {
	t.inclusive = !1, il.init(e, t);
	let n = e._zod.parse;
	ds(e, "propValues", (e) => {
		let t = {}, n = 0;
		for (let r of e.def.options) {
			let i = r._zod.propValues;
			if (!i || Object.keys(i).length === 0) throw Error(`Invalid discriminated union option at index "${e.def.options.indexOf(r)}"`);
			i[e.def.discriminator]?.has(void 0) && n++;
			for (let [e, n] of Object.entries(i)) {
				Object.prototype.hasOwnProperty.call(t, e) || go(t, e, /* @__PURE__ */ new Set());
				for (let r of n) t[e].add(r);
			}
		}
		return !e.def.unionFallback && n > 1 && t[e.def.discriminator]?.delete(void 0), t;
	}), t.options.forEach((e, n) => {
		let r = function(e) {
			let t = Object.getOwnPropertyDescriptor(e, "shape");
			return t?.get ? t.get.raw : t?.value;
		}(e._zod.def);
		if (r && !Object.prototype.hasOwnProperty.call(r, t.discriminator)) throw Error(`Invalid discriminated union option at index "${n}"`);
	});
	let r = mo(() => function(e) {
		let t = /* @__PURE__ */ new Map();
		for (let n of e.options) {
			let r = n._zod.propValues?.[e.discriminator];
			if (!r || r.size === 0) throw Error(`Invalid discriminated union option at index "${e.options.indexOf(n)}"`);
			for (let e of r) if (t.has(e)) {
				if (e !== void 0) throw Error(`Duplicate discriminator value "${String(e)}"`);
				t.set(e, null);
			} else t.set(e, n);
		}
		return t;
	}(t));
	e._zod.parse = (i, a) => {
		let o = i.value;
		if (!vo(o)) return i.issues.push({
			code: "invalid_type",
			expected: "object",
			input: o,
			inst: e
		}), i;
		let s = o?.[t.discriminator], c = r.value.get(s);
		return c && (s !== void 0 || a.direction !== "backward") ? c._zod.run(i, a) : t.unionFallback || a.direction === "backward" ? n(i, a) : (i.issues.push({
			code: "invalid_union",
			errors: [],
			note: "No matching discriminator",
			discriminator: t.discriminator,
			options: Array.from(r.value.keys()).filter((e) => r.value.get(e) !== null),
			input: o,
			path: [t.discriminator],
			inst: e
		}), i);
	};
}), ol = /*@__PURE__*/ L("$ZodRecord", (e, t) => {
	gc.init(e, t);
	let n = vs.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!function(e) {
			if (vo(e) === !1) return !1;
			let t = e.constructor;
			if (t === void 0 || typeof t != "function") return !0;
			let n = t.prototype;
			return vo(n) !== !1 && Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") !== !1;
		}(a)) return r.issues.push({
			expected: "record",
			code: "invalid_type",
			input: a,
			inst: e
		}), r;
		let o = [], s = t.keyType._zod.values;
		if (s && !t.partial) {
			r.value = n ? n.alloc(e, r, {}, i) : {};
			let c = /* @__PURE__ */ new Set(), l;
			for (let n of s) if (typeof n == "string" || typeof n == "number" || typeof n == "symbol") {
				if (c.add(typeof n == "number" ? n.toString() : n), n === "__proto__") continue;
				let s = t.keyType._zod.run({
					value: n,
					issues: []
				}, i);
				if (s instanceof Promise) throw Error("Async schemas not supported in object keys currently");
				if (s.issues.length) {
					r.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: s.issues.map((e) => rs(e, i, ys())),
						input: n,
						path: [n],
						inst: e
					});
					continue;
				}
				let l = s.value;
				if (l === "__proto__") continue;
				let u = t.valueType._zod.run({
					value: a[n],
					issues: []
				}, i);
				u instanceof Promise ? o.push(u.then((e) => {
					e.issues.length && r.issues.push(...Eo(n, e.issues)), r.value[l] = e.value;
				})) : (u.issues.length && r.issues.push(...Eo(n, u.issues)), r.value[l] = u.value);
			}
			for (let e in a) if (!c.has(e)) {
				if (t.mode === "loose") {
					if (e === "__proto__") continue;
					r.value[e] = a[e];
				} else (l ??= []).push(e);
			}
			l && l.length > 0 && r.issues.push({
				code: "unrecognized_keys",
				input: a,
				inst: e,
				keys: l,
				continue: !0
			});
		} else {
			r.value = n ? n.alloc(e, r, {}, i) : {};
			let c;
			for (let n of Reflect.ownKeys(a)) {
				if (n === "__proto__" || !Object.prototype.propertyIsEnumerable.call(a, n)) continue;
				let l = t.keyType._zod.run({
					value: n,
					issues: []
				}, i);
				if (l instanceof Promise) throw Error("Async schemas not supported in object keys currently");
				if (typeof n == "string" && lc.test(n) && l.issues.length) {
					let e = t.keyType._zod.run({
						value: Number(n),
						issues: []
					}, i);
					if (e instanceof Promise) throw Error("Async schemas not supported in object keys currently");
					e.issues.length === 0 && (l = e);
				}
				if (l.issues.length) {
					t.mode === "loose" ? r.value[n] = a[n] : s ? (c ??= []).push(n) : r.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: l.issues.map((e) => rs(e, i, ys())),
						input: n,
						path: [n],
						inst: e
					});
					continue;
				}
				let u = l.value;
				if (u === "__proto__") continue;
				let d = t.valueType._zod.run({
					value: a[n],
					issues: []
				}, i);
				d instanceof Promise ? o.push(d.then((e) => {
					e.issues.length && r.issues.push(...Eo(n, e.issues)), r.value[u] = e.value;
				})) : (d.issues.length && r.issues.push(...Eo(n, d.issues)), r.value[u] = d.value);
			}
			c && c.length > 0 && r.issues.push({
				code: "unrecognized_keys",
				input: a,
				inst: e,
				keys: c,
				continue: !0
			});
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	};
}), sl = /*@__PURE__*/ L("$ZodEnum", (e, t) => {
	gc.init(e, t);
	let n = lo(t.entries), r = new Set(n);
	e._zod.values = r, ds(e, "pattern", (e) => {
		let t = lo(e.def.entries).filter((e) => yo.has(typeof e));
		return RegExp(t.length ? `^(${t.map((e) => bo(e.toString())).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (t, i) => {
		let a = t.value;
		return r.has(a) || t.issues.push({
			code: "invalid_value",
			values: n,
			input: a,
			inst: e
		}), t;
	};
}), cl = /*@__PURE__*/ L("$ZodLiteral", (e, t) => {
	gc.init(e, t);
	let n = new Set(t.values);
	e._zod.values = n, ds(e, "pattern", (e) => {
		let t = e.def.values;
		return RegExp(t.length ? `^(${t.map((e) => typeof e == "string" ? bo(e) : e ? bo(e.toString()) : String(e)).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (r, i) => {
		let a = r.value;
		return n.has(a) || r.issues.push({
			code: "invalid_value",
			values: t.values,
			input: a,
			inst: e
		}), r;
	};
}), ll = /*@__PURE__*/ L("$ZodTransform", (e, t) => {
	gc.init(e, t), e._zod.optin = "optional", vs.memoizer?.guard(e), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new _s(e.constructor.name);
		let i = t.transform(n.value, n);
		if (r.async) return (i instanceof Promise ? i : Promise.resolve(i)).then((e) => (n.value = e, n));
		if (i instanceof Promise) throw new gs();
		return n.value = i, n;
	};
});
function ul(e, t) {
	return e.value = t.issues.length ? void 0 : t.value, e;
}
var dl = /*@__PURE__*/ L("$ZodOptional", (e, t) => {
	gc.init(e, t), ds(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), e._zod.optout = "optional", ds(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? /* @__PURE__ */ new Set([...t, void 0]) : void 0;
	}), ds(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${ho(t.source)})?$`) : void 0;
	}), e._zod.parse = (e, n) => {
		if (e.value === void 0) {
			if (t.innerType._zod.optin !== "defaulted") return e;
			let r = t.innerType._zod.run({
				value: e.value,
				issues: []
			}, n);
			return r instanceof Promise ? r.then((t) => ul(e, t)) : ul(e, r);
		}
		return t.innerType._zod.run(e, n);
	};
}), fl = /*@__PURE__*/ L("$ZodPipe", (e, t) => {
	gc.init(e, t), ds(e, "values", (e) => e.def.in._zod.values), ds(e, "optin", (e) => e.def.in._zod.optin), ds(e, "optout", (e) => e.def.out._zod.optout), ds(e, "propValues", (e) => e.def.in._zod.propValues), e._zod.parse = (e, n) => {
		if (n.direction === "backward") {
			let r = t.out._zod.run(e, n);
			return r instanceof Promise ? r.then((e) => pl(e, t.in, n)) : pl(r, t.in, n);
		}
		let r = t.in._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => pl(e, t.out, n)) : pl(r, t.out, n);
	};
});
function pl(e, t, n) {
	return e.issues.some((e) => e.code !== "unrecognized_keys") ? (e.aborted = !0, e) : t._zod.run({
		value: e.value,
		issues: e.issues
	}, n);
}
var ml = /*@__PURE__*/ L("$ZodCustom", (e, t) => {
	dc.init(e, t), gc.init(e, t), e._zod.parse = (e, t) => e, e._zod.check = (n) => {
		let r = n.value, i = t.fn(r);
		if (i instanceof Promise) return i.then((t) => hl(t, n, r, e));
		hl(i, n, r, e);
	};
});
function hl(e, t, n, r) {
	if (!e) {
		let e = {
			code: "custom",
			input: n,
			inst: r,
			path: [...r._zod.def.path ?? []],
			continue: !r._zod.def.abort
		};
		r._zod.def.params && (e.params = r._zod.def.params), t.issues.push(as(e));
	}
}
// node_modules/zod/v4/locales/en.js
var gl = () => {
	let e = {
		string: {
			unit: "characters",
			verb: "to have"
		},
		file: {
			unit: "bytes",
			verb: "to have"
		},
		array: {
			unit: "items",
			verb: "to have"
		},
		set: {
			unit: "items",
			verb: "to have"
		},
		map: {
			unit: "entries",
			verb: "to have"
		}
	};
	function t(t) {
		return e[t] ?? null;
	}
	let n = {
		regex: "input",
		email: "email address",
		url: "URL",
		emoji: "emoji",
		uuid: "UUID",
		uuidv4: "UUIDv4",
		uuidv6: "UUIDv6",
		nanoid: "nanoid",
		guid: "GUID",
		cuid: "cuid",
		cuid2: "cuid2",
		ulid: "ULID",
		xid: "XID",
		ksuid: "KSUID",
		datetime: "ISO datetime",
		date: "ISO date",
		time: "ISO time",
		duration: "ISO duration",
		ipv4: "IPv4 address",
		ipv6: "IPv6 address",
		mac: "MAC address",
		cidrv4: "IPv4 range",
		cidrv6: "IPv6 range",
		base64: "base64-encoded string",
		base64url: "base64url-encoded string",
		json_string: "JSON string",
		e164: "E.164 number",
		currency_code: "currency code",
		credit_card: "credit card number",
		iban: "IBAN",
		jwt: "JWT",
		template_literal: "input"
	}, r = { nan: "NaN" };
	function i(e, t) {
		return e === "number" && typeof t == "number" && !Number.isFinite(t) ? String(t) : r[e] ?? e;
	}
	return (e) => {
		switch (e.code) {
			case "invalid_type": return `Invalid input: expected ${i(e.expected)}, received ${i(is(e.input), e.input)}`;
			case "invalid_value": return e.values.length === 1 ? `Invalid input: expected ${So(e.values[0])}` : `Invalid option: expected one of ${uo(e.values, "|")}`;
			case "too_big": {
				let n = e.exact ? "exactly " : e.inclusive ? "<=" : "<", r = t(e.origin);
				return r ? `Too big: expected ${e.origin ?? "value"} to have ${n}${e.maximum.toString()} ${r.unit ?? "elements"}` : `Too big: expected ${e.origin ?? "value"} to be ${n}${e.maximum.toString()}`;
			}
			case "too_small": {
				let n = e.exact ? "exactly " : e.inclusive ? ">=" : ">", r = t(e.origin);
				return r ? `Too small: expected ${e.origin} to have ${n}${e.minimum.toString()} ${r.unit}` : `Too small: expected ${e.origin} to be ${n}${e.minimum.toString()}`;
			}
			case "invalid_format": return e.format === "starts_with" ? `Invalid string: must start with "${e.prefix}"` : e.format === "ends_with" ? `Invalid string: must end with "${e.suffix}"` : e.format === "includes" ? `Invalid string: must include "${e.includes}"` : e.format === "regex" ? `Invalid string: must match pattern ${e.pattern}` : `Invalid ${n[e.format] ?? e.format}`;
			case "not_multiple_of": return `Invalid number: must be a multiple of ${e.divisor}`;
			case "unrecognized_keys": return `Unrecognized key${e.keys.length > 1 ? "s" : ""}: ${uo(e.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${e.origin}`;
			case "invalid_union": return e.options && Array.isArray(e.options) && e.options.length > 0 ? `Invalid discriminator value. Expected ${e.options.map((e) => `'${e}'`).join(" | ")}` : e.inclusive === !1 ? "Invalid input: more than one option matched" : "Invalid input";
			case "invalid_element": return `Invalid value in ${e.origin}`;
			default: return "Invalid input";
		}
	};
};
function _l() {
	return { localeError: gl() };
}
// node_modules/zod/v4/core/api.js
function vl(e) {
	return e.checks &&= [...e.checks], e;
}
// @__NO_SIDE_EFFECTS__
function yl(e) {
	return /* @__PURE__ */ function(e, t) {
		return new pc({
			check: "greater_than",
			...xo(t),
			value: e,
			inclusive: !0
		});
	}(0, e);
}
// node_modules/zod/v4/classic/errors.js
var bl = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function xl(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		get() {
			let e = n(this);
			return Object.defineProperty(this, t, {
				value: e,
				configurable: !0,
				writable: !0
			}), e;
		},
		set(e) {
			Object.defineProperty(this, t, {
				value: e,
				configurable: !0,
				writable: !0
			});
		}
	});
}
// node_modules/zod/v4/classic/parse.js
var Sl = /* @__PURE__ */ oc(/*@__PURE__*/ L("ZodError", (e, t) => {
	ws.init(e, t), e.name = "ZodError";
	let n = Object.getPrototypeOf(e);
	bl.has(n) || (bl.add(n), xl(n, "format", (e) => (t) => tc(e, t)), xl(n, "flatten", (e) => (t) => ec(e, t)), xl(n, "addIssue", (e) => (t) => {
		e.issues.push(t), e.message = JSON.stringify(e.issues, fo, 2);
	}), xl(n, "addIssues", (e) => (t) => {
		e.issues.push(...t), e.message = JSON.stringify(e.issues, fo, 2);
	}), Object.defineProperty(n, "isEmpty", {
		configurable: !0,
		enumerable: !1,
		get() {
			return this.issues.length === 0;
		}
	}));
}, void 0, { Parent: Error })), 
// node_modules/eventsource-parser/dist/index.js
Cl = class extends Error {
	constructor(e, t) {
		super(e), this.name = "ParseError", this.type = t.type, this.field = t.field, this.value = t.value, this.line = t.line;
	}
}, wl = 10, Tl = 13, R = 32;
function El(e) {}
function eu(e, t, n) {
	return n === 100 && e.charCodeAt(t + 1) === 97 && e.charCodeAt(t + 2) === 116 && e.charCodeAt(t + 3) === 97 && e.charCodeAt(t + 4) === 58;
}
function tu(e, t, n) {
	return n === 101 && e.charCodeAt(t + 1) === 118 && e.charCodeAt(t + 2) === 101 && e.charCodeAt(t + 3) === 110 && e.charCodeAt(t + 4) === 116 && e.charCodeAt(t + 5) === 58;
}
// node_modules/eventsource-parser/dist/stream.js
var nu = class extends TransformStream {
	constructor({ onError: e, onRetry: t, onComment: n, maxBufferSize: r } = {}) {
		let i;
		super({
			start(a) {
				i = function(e) {
					if (typeof e == "function") throw TypeError("`config` must be an object, got a function instead. Did you mean `createParser({onEvent: fn})`?");
					let { onEvent: t = El, onError: n = El, onRetry: r = El, onComment: i, maxBufferSize: a } = e, o = [], s = 0, c = !0, l, u = "", d = 0, f, p = !1;
					function m() {
						a !== void 0 && (s + u.length <= a || (p = !0, o.length = 0, s = 0, l = void 0, u = "", d = 0, f = void 0, n(new Cl(`Buffered data exceeded max buffer size of ${a} characters`, { type: "max-buffer-size-exceeded" }))));
					}
					function h(e) {
						let n = 0;
						if (e.indexOf("\r") === -1) {
							let r = e.indexOf("\n", n);
							for (; r !== -1;) {
								if (n === r) {
									d > 0 && t({
										id: l,
										event: f,
										data: u
									}), l = void 0, u = "", d = 0, f = void 0, n = r + 1, r = e.indexOf("\n", n);
									continue;
								}
								let i = e.charCodeAt(n);
								if (eu(e, n, i)) {
									let i = e.charCodeAt(n + 5) === R ? n + 6 : n + 5, a = e.slice(i, r);
									if (d === 0 && e.charCodeAt(r + 1) === wl) {
										t({
											id: l,
											event: f,
											data: a
										}), l = void 0, u = "", f = void 0, n = r + 2, r = e.indexOf("\n", n);
										continue;
									}
									u = d === 0 ? a : `${u}
${a}`, d++;
								} else tu(e, n, i) ? f = e.slice(e.charCodeAt(n + 6) === R ? n + 7 : n + 6, r) || void 0 : g(e, n, r);
								n = r + 1, r = e.indexOf("\n", n);
							}
							return e.slice(n);
						}
						for (; n < e.length;) {
							let t = e.indexOf("\r", n), r = e.indexOf("\n", n), i = -1;
							if (t !== -1 && r !== -1 ? i = t < r ? t : r : t === -1 ? r !== -1 && (i = r) : i = t === e.length - 1 ? -1 : t, i === -1) break;
							g(e, n, i), n = i + 1, e.charCodeAt(n - 1) === Tl && e.charCodeAt(n) === wl && n++;
						}
						return e.slice(n);
					}
					function g(e, n, r) {
						if (n === r) {
							d > 0 && t({
								id: l,
								event: f,
								data: u
							}), l = void 0, u = "", d = 0, f = void 0;
							return;
						}
						let a = e.charCodeAt(n);
						if (eu(e, n, a)) {
							let t = e.charCodeAt(n + 5) === R ? n + 6 : n + 5, i = e.slice(t, r);
							u = d === 0 ? i : `${u}
${i}`, d++;
							return;
						}
						if (tu(e, n, a)) {
							f = e.slice(e.charCodeAt(n + 6) === R ? n + 7 : n + 6, r) || void 0;
							return;
						}
						if (a === 105 && e.charCodeAt(n + 1) === 100 && e.charCodeAt(n + 2) === 58) {
							let t = e.slice(e.charCodeAt(n + 3) === R ? n + 4 : n + 3, r);
							t.includes("\0") || (l = t);
							return;
						}
						if (a === 58) {
							if (i) {
								let t = e.slice(n, r);
								i(t.slice(e.charCodeAt(n + 1) === R ? 2 : 1));
							}
							return;
						}
						let o = e.slice(n, r), s = o.indexOf(":");
						if (s === -1) {
							_(o, "", o);
							return;
						}
						let c = o.slice(0, s), p = o.charCodeAt(s + 1) === R ? 2 : 1;
						_(c, o.slice(s + p), o);
					}
					function _(e, t, i) {
						switch (e) {
							case "event":
								f = t || void 0;
								break;
							case "data":
								u = d === 0 ? t : `${u}
${t}`, d++;
								break;
							case "id":
								t.includes("\0") || (l = t);
								break;
							case "retry":
								/^\d+$/.test(t) ? r(parseInt(t, 10)) : n(new Cl(`Invalid \`retry\` value: "${t}"`, {
									type: "invalid-retry",
									value: t,
									line: i
								}));
								break;
							default: n(new Cl(`Unknown field "${e.length > 20 ? `${e.slice(0, 20)}…` : e}"`, {
								type: "unknown-field",
								field: e,
								value: t,
								line: i
							}));
						}
					}
					return {
						feed: function(e) {
							if (p) throw Error("Cannot feed parser: it was terminated after exceeding the configured max buffer size. Call `reset()` to resume parsing.");
							if (c && (c = !1, e.charCodeAt(0) === 239 && e.charCodeAt(1) === 187 && e.charCodeAt(2) === 191 && (e = e.slice(3))), o.length === 0) {
								let t = h(e);
								t !== "" && (o.push(t), s = t.length), m();
								return;
							}
							if (e.indexOf("\n") === -1 && e.indexOf("\r") === -1) {
								o.push(e), s += e.length, m();
								return;
							}
							o.push(e);
							let t = o.join("");
							o.length = 0, s = 0;
							let n = h(t);
							n !== "" && (o.push(n), s = n.length), m();
						},
						reset: function(e = {}) {
							if (e.consume && o.length > 0) {
								let e = o.join("");
								g(e, 0, e.length);
							}
							c = !0, l = void 0, u = "", d = 0, f = void 0, o.length = 0, s = 0, p = !1;
						}
					};
				}({
					onEvent: (e) => {
						a.enqueue(e);
					},
					onError(t) {
						typeof e == "function" && e(t), (e === "terminate" || t.type === "max-buffer-size-exceeded") && a.error(t);
					},
					onRetry: t,
					onComment: n,
					maxBufferSize: r
				});
			},
			transform(e) {
				i.feed(e);
			}
		});
	}
}, 
// node_modules/@ai-sdk/provider-utils/dist/validate-5f20661f.js
ru = Symbol.for("vercel.ai.schema");
function iu(e, { validate: t } = {}) {
	return {
		[ru]: !0,
		_type: void 0,
		get jsonSchema() {
			return typeof e == "function" && (e = e()), e;
		},
		validate: t
	};
}
function au(e) {
	return typeof e == "object" && !!e && ru in e && e[ru] === !0 && "jsonSchema" in e && "validate" in e;
}
async function ou(e, t) {
	ys().localeError || ys(_l());
	let n = await Sl(e, t);
	return n.success ? {
		success: !0,
		value: n.data
	} : {
		success: !1,
		error: n.error
	};
}
async function su(e, t) {
	let n = await e.safeParseAsync(t);
	return n.success ? {
		success: !0,
		value: n.data
	} : {
		success: !1,
		error: n.error
	};
}
async function cu(e, t) {
	let n = await e["~standard"].validate(t);
	return n.issues === void 0 && "value" in n ? {
		success: !0,
		value: n.value
	} : {
		success: !1,
		error: new ba({
			value: t,
			cause: n.issues
		})
	};
}
async function lu(e, t) {
	if (au(e)) return e.validate == null ? {
		success: !0,
		value: t
	} : e.validate(t);
	if ((typeof e == "object" || typeof e == "function") && e !== null && "~standard" in e && typeof e["~standard"] == "object" && e["~standard"] !== null) return e["~standard"].vendor === "zod" ? function(e) {
		return "_zod" in e;
	}(e) ? ou(e, t) : su(e, t) : cu(e, t);
	if (typeof e == "function") {
		let n = e();
		return au(n) ? n.validate == null ? {
			success: !0,
			value: t
		} : n.validate(t) : {
			success: !1,
			error: new ba({
				value: t,
				cause: /* @__PURE__ */ Error("Invalid lazy schema.")
			})
		};
	}
	return {
		success: !1,
		error: new ba({
			value: t,
			cause: /* @__PURE__ */ Error("Invalid schema.")
		})
	};
}
async function uu({ value: e, schema: t, context: n }) {
	let r = await du({
		value: e,
		schema: t,
		context: n
	});
	if (!r.success) throw ba.wrap({
		value: e,
		cause: r.error,
		context: n
	});
	return r.value;
}
async function du({ value: e, schema: t, context: n }) {
	try {
		let r = await lu(t, e);
		return r.success ? {
			success: !0,
			value: r.value,
			rawValue: e
		} : {
			success: !1,
			error: ba.wrap({
				value: e,
				cause: r.error,
				context: n
			}),
			rawValue: e
		};
	} catch (t) {
		return {
			success: !1,
			error: ba.wrap({
				value: e,
				cause: t,
				context: n
			}),
			rawValue: e
		};
	}
}
async function fu({ text: e, schema: t }) {
	try {
		let n = so(e);
		return t == null ? {
			success: !0,
			value: n,
			rawValue: n
		} : await du({
			value: n,
			schema: t
		});
	} catch (t) {
		return {
			success: !1,
			error: ga.isInstance(t) ? t : new ga({
				text: e,
				cause: t
			}),
			rawValue: void 0
		};
	}
}
var pu = 67108864;
function mu({ stream: e, schema: t, maxEventSize: n = pu }) {
	return e.pipeThrough(new TextDecoderStream()).pipeThrough(new nu({ maxBufferSize: n })).pipeThrough(new TransformStream({ async transform({ data: e }, n) {
		e !== "[DONE]" && n.enqueue(await fu({
			text: e,
			schema: t
		}));
	} }));
}
// node_modules/zod/v4/mini/schemas.js
var hu = /*@__PURE__*/ L("ZodMiniType", (e, t) => {
	if (!e._zod) throw Error("Uninitialized schema in ZodMiniType.");
	gc.init(e, t), e.def = t, e.type = t.type;
}, {
	get with() {
		return this.check;
	},
	set with(e) {
		os(this, "with", e);
	},
	parse(e, t) {
		return nc(this, e, t, { callee: this.parse });
	},
	parseAsync(e, t) {
		return rc(this, e, t, { callee: this.parseAsync });
	},
	safeParse(e, t) {
		return ic(this, e, t);
	},
	safeParseAsync(e, t) {
		return sc(this, e, t);
	},
	check(...e) {
		let t = this.def;
		return this.clone({
			...t,
			checks: [...t.checks ?? [], ...e.map((e) => typeof e == "function" ? { _zod: {
				check: e,
				def: { check: "custom" },
				onattach: []
			} } : e)]
		}, { parent: !0 });
	},
	clone(e, t) {
		return function(e, t, n) {
			let r = new e._zod.constr(t ?? e._zod.def);
			return (!t || n?.parent) && (r._zod.parent = e), r;
		}(this, e, t);
	},
	brand() {
		return this;
	},
	register(e, t) {
		return e.add(this, t), this;
	},
	apply(e, ...t) {
		return t.length === 0 ? e(this) : e(this, ...t);
	}
}), gu = /*@__PURE__*/ L("ZodMiniString", (e, t) => {
	yc.init(e, t), hu.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function z(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e(vl({
			type: "string",
			...xo(t)
		}));
	}(gu, e);
}
var _u = /*@__PURE__*/ L("ZodMiniNumber", (e, t) => {
	bc.init(e, t), hu.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function vu(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e(vl({
			type: "number",
			checks: [],
			...xo(t)
		}));
	}(_u, e);
}
var yu = /*@__PURE__*/ L("ZodMiniNumberFormat", (e, t) => {
	xc.init(e, t), _u.init(e, t);
});
function bu(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e({
			type: "number",
			check: "number_format",
			abort: !1,
			format: "safeint",
			...xo(t)
		});
	}(yu, e);
}
var xu = /*@__PURE__*/ L("ZodMiniBoolean", (e, t) => {
	Sc.init(e, t), hu.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function Su(e) {
	return /* @__PURE__ */ function(e, t) {
		return new e({
			type: "boolean",
			...xo(t)
		});
	}(xu, e);
}
var Cu = /*@__PURE__*/ L("ZodMiniUnknown", (e, t) => {
	Cc.init(e, t), hu.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function B() {
	return /* @__PURE__ */ function(e) {
		return new e({ type: "unknown" });
	}(Cu);
}
var wu = /*@__PURE__*/ L("ZodMiniArray", (e, t) => {
	Ec.init(e, t), hu.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function Tu(e, t) {
	return new wu({
		type: "array",
		element: e,
		...xo(t)
	});
}
var Eu = /*@__PURE__*/ L("ZodMiniObject", (e, t) => {
	nl.init(e, t), hu.init(e, t), function(e, t, n, r) {
		let i = function(e, t) {
			let n = Object.getPrototypeOf(e);
			return t in n ? void 0 : n;
		}(e, t);
		i && Object.defineProperty(i, t, {
			configurable: !0,
			get() {
				let e = {
					configurable: !0,
					writable: !0,
					enumerable: r,
					value: void 0
				};
				return Object.defineProperty(this, t, e), e.value = n(this), Object.defineProperty(this, t, e), e.value;
			},
			set(e) {
				Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					enumerable: r,
					value: e
				});
			}
		});
	}(e, "shape", (e) => e._zod.def.shape, !1);
});
// @__NO_SIDE_EFFECTS__
function ed(e, t) {
	return new Eu({
		type: "object",
		shape: e ?? {},
		...xo(t)
	});
}
// @__NO_SIDE_EFFECTS__
function V(e, t) {
	return new Eu({
		type: "object",
		shape: e,
		catchall: /* @__PURE__ */ B(),
		...xo(t)
	});
}
var td = /*@__PURE__*/ L("ZodMiniUnion", (e, t) => {
	il.init(e, t), hu.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function nd(e, t) {
	return new td({
		type: "union",
		options: e,
		...xo(t)
	});
}
var rd = /*@__PURE__*/ L("ZodMiniDiscriminatedUnion", (e, t) => {
	al.init(e, t), hu.init(e, t);
}), id = /*@__PURE__*/ L("ZodMiniRecord", (e, t) => {
	ol.init(e, t), hu.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function ad(e, t, n) {
	return !t || !t._zod ? new id({
		type: "record",
		keyType: /* @__PURE__ */ z(),
		valueType: e,
		...xo(t)
	}) : new id({
		type: "record",
		keyType: e,
		valueType: t,
		...xo(n)
	});
}
var od = /*@__PURE__*/ L("ZodMiniEnum", (e, t) => {
	sl.init(e, t), hu.init(e, t), e.options = [...e._zod.values];
});
// @__NO_SIDE_EFFECTS__
function sd(e, t) {
	return new od({
		type: "enum",
		entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
		...xo(t)
	});
}
var cd = /*@__PURE__*/ L("ZodMiniLiteral", (e, t) => {
	cl.init(e, t), hu.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function H(e, t) {
	return new cd({
		type: "literal",
		values: Array.isArray(e) ? e : [e],
		...xo(t)
	});
}
var ld = /*@__PURE__*/ L("ZodMiniTransform", (e, t) => {
	ll.init(e, t), hu.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function ud(e) {
	return new ld({
		type: "transform",
		transform: e
	});
}
var dd = /*@__PURE__*/ L("ZodMiniOptional", (e, t) => {
	dl.init(e, t), hu.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function U(e) {
	return new dd({
		type: "optional",
		innerType: e
	});
}
var fd = /*@__PURE__*/ L("ZodMiniPipe", (e, t) => {
	fl.init(e, t), hu.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function pd(e, t) {
	return new fd({
		type: "pipe",
		in: e,
		out: t
	});
}
var md = /*@__PURE__*/ L("ZodMiniCustom", (e, t) => {
	ml.init(e, t), hu.init(e, t);
});
// @__NO_SIDE_EFFECTS__
function hd(e, t) {
	return /* @__PURE__ */ function(e, t, n) {
		let r = xo(n);
		return r.abort ??= !0, new e({
			type: "custom",
			check: "custom",
			fn: t,
			...r
		});
	}(md, e ?? (() => !0), t);
}
// node_modules/ai/dist/helpers-a8eda3ea.js
var gd = "AI_InvalidArgumentError", _d = `vercel.ai.error.${gd}`, vd = Symbol.for(_d), yd = class extends Ei {
	constructor({ parameter: e, value: t, message: n }) {
		super({
			name: gd,
			message: `Invalid argument for parameter ${e}: ${n}`
		}), this[vd] = !0, this.parameter = e, this.value = t;
	}
	static isInstance(e) {
		return Ei.hasMarker(e, _d);
	}
}, bd = "AI_UIMessageStreamError", xd = `vercel.ai.error.${bd}`, Sd = Symbol.for(xd), Cd = class extends Ei {
	constructor({ chunkType: e, chunkId: t, message: n }) {
		super({
			name: bd,
			message: n
		}), this[Sd] = !0, this.chunkType = e, this.chunkId = t;
	}
	static isInstance(e) {
		return Ei.hasMarker(e, xd);
	}
};
function wd(e, t) {
	if (e === void 0 && t === void 0) return;
	if (e === void 0) return t;
	if (t === void 0) return e;
	let n = { ...e };
	for (let r in t) if (r !== "__proto__" && r !== "constructor" && r !== "prototype" && Object.prototype.hasOwnProperty.call(t, r)) {
		let i = t[r];
		if (i === void 0) continue;
		let a = r in e ? e[r] : void 0, o = typeof i == "object" && !!i && !Array.isArray(i) && !(i instanceof Date) && !(i instanceof RegExp), s = typeof a == "object" && !!a && !Array.isArray(a) && !(a instanceof Date) && !(a instanceof RegExp);
		n[r] = o && s ? wd(a, i) : i;
	}
	return n;
}
async function Td(e) {
	if (e === void 0) return {
		value: void 0,
		state: "undefined-input"
	};
	let t = await fu({ text: e });
	return t.success ? {
		value: t.value,
		state: "successful-parse"
	} : (t = await fu({ text: function(e) {
		let t = ["ROOT"], n = -1, r = null, i = 0;
		function a(e) {
			return e >= "0" && e <= "9" || e >= "A" && e <= "F" || e >= "a" && e <= "f";
		}
		function o(e, i, a) {
			switch (e) {
				case "\"":
					n = i, t.pop(), t.push(a), t.push("INSIDE_STRING");
					break;
				case "f":
				case "t":
				case "n":
					n = i, r = i, t.pop(), t.push(a), t.push("INSIDE_LITERAL");
					break;
				case "-":
					t.pop(), t.push(a), t.push("INSIDE_NUMBER");
					break;
				case "0":
				case "1":
				case "2":
				case "3":
				case "4":
				case "5":
				case "6":
				case "7":
				case "8":
				case "9":
					n = i, t.pop(), t.push(a), t.push("INSIDE_NUMBER");
					break;
				case "{":
					n = i, t.pop(), t.push(a), t.push("INSIDE_OBJECT_START");
					break;
				case "[": n = i, t.pop(), t.push(a), t.push("INSIDE_ARRAY_START");
			}
		}
		function s(e, r) {
			switch (e) {
				case ",":
					t.pop(), t.push("INSIDE_OBJECT_AFTER_COMMA");
					break;
				case "}": n = r, t.pop();
			}
		}
		function c(e, r) {
			switch (e) {
				case ",":
					t.pop(), t.push("INSIDE_ARRAY_AFTER_COMMA");
					break;
				case "]": n = r, t.pop();
			}
		}
		for (let l = 0; l < e.length; l++) {
			let u = e[l];
			switch (t[t.length - 1]) {
				case "ROOT":
					o(u, l, "FINISH");
					break;
				case "INSIDE_OBJECT_START":
					switch (u) {
						case "\"":
							t.pop(), t.push("INSIDE_OBJECT_KEY");
							break;
						case "}": n = l, t.pop();
					}
					break;
				case "INSIDE_OBJECT_AFTER_COMMA":
					u === "\"" && (t.pop(), t.push("INSIDE_OBJECT_KEY"));
					break;
				case "INSIDE_OBJECT_KEY":
					u === "\"" && (t.pop(), t.push("INSIDE_OBJECT_AFTER_KEY"));
					break;
				case "INSIDE_OBJECT_AFTER_KEY":
					u === ":" && (t.pop(), t.push("INSIDE_OBJECT_BEFORE_VALUE"));
					break;
				case "INSIDE_OBJECT_BEFORE_VALUE":
					o(u, l, "INSIDE_OBJECT_AFTER_VALUE");
					break;
				case "INSIDE_OBJECT_AFTER_VALUE":
					s(u, l);
					break;
				case "INSIDE_STRING":
					switch (u) {
						case "\"":
							t.pop(), n = l;
							break;
						case "\\":
							t.push("INSIDE_STRING_ESCAPE");
							break;
						default: n = l;
					}
					break;
				case "INSIDE_ARRAY_START":
					u === "]" ? (n = l, t.pop()) : o(u, l, "INSIDE_ARRAY_AFTER_VALUE");
					break;
				case "INSIDE_ARRAY_AFTER_VALUE":
					switch (u) {
						case ",":
							t.pop(), t.push("INSIDE_ARRAY_AFTER_COMMA");
							break;
						case "]":
							n = l, t.pop();
							break;
						default: n = l;
					}
					break;
				case "INSIDE_ARRAY_AFTER_COMMA":
					o(u, l, "INSIDE_ARRAY_AFTER_VALUE");
					break;
				case "INSIDE_STRING_ESCAPE":
					t.pop(), u === "u" ? (i = 0, t.push("INSIDE_STRING_UNICODE_ESCAPE")) : n = l;
					break;
				case "INSIDE_STRING_UNICODE_ESCAPE":
					a(u) && ++i === 4 && (t.pop(), n = l);
					break;
				case "INSIDE_NUMBER":
					switch (u) {
						case "0":
						case "1":
						case "2":
						case "3":
						case "4":
						case "5":
						case "6":
						case "7":
						case "8":
						case "9":
							n = l;
							break;
						case "e":
						case "E":
						case "-":
						case ".": break;
						case ",":
							t.pop(), t[t.length - 1] === "INSIDE_ARRAY_AFTER_VALUE" && c(u, l), t[t.length - 1] === "INSIDE_OBJECT_AFTER_VALUE" && s(u, l);
							break;
						case "}":
							t.pop(), t[t.length - 1] === "INSIDE_OBJECT_AFTER_VALUE" && s(u, l);
							break;
						case "]":
							t.pop(), t[t.length - 1] === "INSIDE_ARRAY_AFTER_VALUE" && c(u, l);
							break;
						default: t.pop();
					}
					break;
				case "INSIDE_LITERAL": {
					let i = e.substring(r, l + 1);
					!"false".startsWith(i) && !"true".startsWith(i) && !"null".startsWith(i) ? (t.pop(), t[t.length - 1] === "INSIDE_OBJECT_AFTER_VALUE" ? s(u, l) : t[t.length - 1] === "INSIDE_ARRAY_AFTER_VALUE" && c(u, l)) : n = l;
				}
			}
		}
		let l = e.slice(0, n + 1);
		for (let n = t.length - 1; n >= 0; n--) switch (t[n]) {
			case "INSIDE_STRING":
				l += "\"";
				break;
			case "INSIDE_OBJECT_KEY":
			case "INSIDE_OBJECT_AFTER_KEY":
			case "INSIDE_OBJECT_AFTER_COMMA":
			case "INSIDE_OBJECT_START":
			case "INSIDE_OBJECT_BEFORE_VALUE":
			case "INSIDE_OBJECT_AFTER_VALUE":
				l += "}";
				break;
			case "INSIDE_ARRAY_START":
			case "INSIDE_ARRAY_AFTER_COMMA":
			case "INSIDE_ARRAY_AFTER_VALUE":
				l += "]";
				break;
			case "INSIDE_LITERAL": {
				let t = e.substring(r, e.length);
				"true".startsWith(t) ? l += "true".slice(t.length) : "false".startsWith(t) ? l += "false".slice(t.length) : "null".startsWith(t) && (l += "null".slice(t.length));
			}
		}
		return l;
	}(e) })).success ? {
		value: t.value,
		state: "repaired-parse"
	} : {
		value: void 0,
		state: "failed-parse"
	};
}
new TextEncoder();
var Ed = Symbol("invalid");
function ef(e, t, n) {
	switch (typeof e) {
		case "string":
		case "boolean": return e;
		case "number": return Number.isFinite(e) ? e : Ed;
		case "object": {
			if (e === null) return e;
			if (n.has(e)) return Ed;
			n.add(e);
			let r = Array.isArray(e) ? tf(e, t, n) : nf(e, t, n);
			return n.delete(e), r;
		}
		default: return Ed;
	}
}
function tf(e, t, n) {
	let r;
	for (let i = 0; i < e.length; i++) {
		let a = e[i];
		t.push(i);
		let o = ef(a, t, n);
		if (o === Ed) return Ed;
		t.pop(), r == null ? o !== a && (r = e.slice(0, i)).push(o) : r.push(o);
	}
	return r ?? e;
}
function nf(e, t, n) {
	if (!function(e) {
		let t = e.constructor;
		if (typeof t != "function") return !0;
		let n = t.prototype;
		return typeof n == "object" && !!n && Object.prototype.hasOwnProperty.call(n, "isPrototypeOf");
	}(e) || function(e) {
		let t = Object.getOwnPropertySymbols(e);
		for (let n = 0; n < t.length; n++) if (Object.prototype.propertyIsEnumerable.call(e, t[n])) return !0;
		return !1;
	}(e)) return Ed;
	let r = Object.keys(e), i;
	for (let a = 0; a < r.length; a++) {
		let o = r[a];
		if (o === "__proto__") {
			i ??= rf(e, r, a);
			continue;
		}
		let s = e[o], c = s;
		if (s !== void 0) {
			if (t.push(o), (c = ef(s, t, n)) === Ed) return Ed;
			t.pop();
		}
		i == null ? c !== s && (i = rf(e, r, a), i[o] = c) : i[o] = c;
	}
	return i ?? e;
}
function rf(e, t, n) {
	let r = {};
	for (let i = 0; i < n; i++) r[t[i]] = e[t[i]];
	return r;
}
function af() {
	return Object.create(null);
}
function of(e) {
	return e.type.startsWith("tool-");
}
function sf(e) {
	return e.type === "dynamic-tool";
}
function cf(e) {
	return of(e) || sf(e);
}
function lf(e) {
	return e.type.split("-").slice(1).join("-");
}
function uf(e) {
	return sf(e) ? e.toolName : lf(e);
}
async function df({ stream: e, onError: t, abortSignal: n }) {
	let r = e.getReader(), i = () => {
		r.cancel().catch(() => {});
	};
	n?.aborted ? i() : n?.addEventListener("abort", i, { once: !0 });
	try {
		for (;;) {
			let { done: e } = await r.read();
			if (e) break;
		}
	} catch (e) {
		t?.(e);
	} finally {
		n?.removeEventListener("abort", i), r.releaseLock();
	}
}
var { atob: ff } = globalThis, pf = class {
	constructor() {
		this.queue = [], this.isProcessing = !1, this.idleWaiters = [];
	}
	async processQueue() {
		if (!this.isProcessing) {
			this.isProcessing = !0;
			try {
				for (; this.queue.length > 0;) await this.queue[0](), this.queue.shift();
			} finally {
				this.isProcessing = !1;
				for (let e of this.idleWaiters.splice(0)) e();
			}
		}
	}
	async run(e) {
		return new Promise((t, n) => {
			this.queue.push(async () => {
				try {
					await e(), t();
				} catch (e) {
					n(e);
				}
			}), this.processQueue();
		});
	}
	async waitForIdle() {
		(this.isProcessing || this.queue.length !== 0) && await new Promise((e) => {
			this.idleWaiters.push(e);
		});
	}
};
async function mf(e) {
	if (e == null) return [];
	if (!globalThis.FileList || !(e instanceof globalThis.FileList)) throw new wa({
		functionality: "FileList",
		message: "FileList is not supported in the current environment"
	});
	return Promise.all(Array.from(e).map(async (e) => {
		let { name: t, type: n } = e;
		return {
			type: "file",
			mediaType: n,
			filename: t,
			url: await new Promise((t, n) => {
				let r = new FileReader();
				r.onload = (e) => {
					t(e.target?.result);
				}, r.onerror = (e) => n(e), r.readAsDataURL(e);
			})
		};
	}));
}
// node_modules/ai/dist/zod-mini-7e2be445.js
function hf(e) {
	return /* @__PURE__ */ pd(/* @__PURE__ */ Tu(/* @__PURE__ */ B()), /* @__PURE__ */ ud((t, n) => {
		let r = [];
		for (let [i, a] of t.entries()) {
			let t = ic(e(a), a);
			if (!t.success) {
				for (let e of t.error.issues) n.issues.push({
					...e,
					path: [i, ...e.path]
				});
				return ps;
			}
			r.push(t.data);
		}
		return r;
	}));
}
// node_modules/ai/dist/ui-message-chunks-f16dc6ff.js
var gf = function(e) {
	let t;
	return () => t ??= e();
}(() => {
	var e;
	let { toolMetadataSchema: t, providerMetadataSchema: n } = function() {
		let e = /* @__PURE__ */ pd(/* @__PURE__ */ B(), /* @__PURE__ */ ud((e, t) => {
			let n = function(e) {
				let t = [], n = ef(e, t, /* @__PURE__ */ new Set());
				return n === Ed ? {
					success: !1,
					path: t
				} : {
					success: !0,
					value: n
				};
			}(e);
			return n.success ? n.value : (t.issues.push({
				code: "custom",
				message: "Invalid JSON value. Expected null, a string, a finite number, a boolean, an array, or an object.",
				input: e,
				path: n.path
			}), ps);
		})), t = /* @__PURE__ */ hd();
		return {
			jsonValueSchema: e,
			toolMetadataSchema: /* @__PURE__ */ pd(e, /* @__PURE__ */ ad(/* @__PURE__ */ z(), t)),
			providerMetadataSchema: /* @__PURE__ */ pd(e, /* @__PURE__ */ ad(/* @__PURE__ */ z(), /* @__PURE__ */ ad(/* @__PURE__ */ z(), t)))
		};
	}(), r = (e = n, /* @__PURE__ */ ed({
		source: /* @__PURE__ */ function(e, t, n) {
			return new rd({
				type: "union",
				options: t,
				discriminator: e,
				...xo(n)
			});
		}("sourceType", [/* @__PURE__ */ ed({
			type: /* @__PURE__ */ H("source"),
			sourceType: /* @__PURE__ */ H("url"),
			id: /* @__PURE__ */ z(),
			url: /* @__PURE__ */ z(),
			title: /* @__PURE__ */ U(/* @__PURE__ */ z()),
			providerMetadata: /* @__PURE__ */ U(e)
		}), /* @__PURE__ */ ed({
			type: /* @__PURE__ */ H("source"),
			sourceType: /* @__PURE__ */ H("document"),
			id: /* @__PURE__ */ z(),
			mediaType: /* @__PURE__ */ z(),
			title: /* @__PURE__ */ z(),
			filename: /* @__PURE__ */ U(/* @__PURE__ */ z()),
			providerMetadata: /* @__PURE__ */ U(e)
		})]),
		startIndex: /* @__PURE__ */ U((/* @__PURE__ */ vu()).check(bu()).check(/* @__PURE__ */ yl())),
		endIndex: /* @__PURE__ */ U((/* @__PURE__ */ vu()).check(bu()).check(/* @__PURE__ */ yl())),
		citedText: /* @__PURE__ */ U(/* @__PURE__ */ z())
	}));
	return function(e) {
		return ys().localeError || ys(_l()), iu(() => {
			throw Error("JSON Schema conversion is not supported for this internal validator.");
		}, { validate: async (t) => {
			let n = await Sl(e, t);
			return n.success ? {
				success: !0,
				value: n.data
			} : {
				success: !1,
				error: n.error
			};
		} });
	}(/* @__PURE__ */ nd([
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("text-start"),
			id: /* @__PURE__ */ z(),
			providerMetadata: /* @__PURE__ */ U(n)
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("text-delta"),
			id: /* @__PURE__ */ z(),
			delta: /* @__PURE__ */ z(),
			providerMetadata: /* @__PURE__ */ U(n)
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("text-end"),
			id: /* @__PURE__ */ z(),
			citations: /* @__PURE__ */ U(/* @__PURE__ */ Tu(r)),
			providerMetadata: /* @__PURE__ */ U(n)
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("error"),
			errorText: /* @__PURE__ */ z()
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("tool-input-start"),
			toolCallId: /* @__PURE__ */ z(),
			toolName: /* @__PURE__ */ z(),
			inputEncoding: /* @__PURE__ */ U(/* @__PURE__ */ sd(["json", "text"])),
			providerExecuted: /* @__PURE__ */ U(/* @__PURE__ */ Su()),
			providerMetadata: /* @__PURE__ */ U(n),
			toolMetadata: /* @__PURE__ */ U(t),
			dynamic: /* @__PURE__ */ U(/* @__PURE__ */ Su()),
			title: /* @__PURE__ */ U(/* @__PURE__ */ z())
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("tool-input-delta"),
			toolCallId: /* @__PURE__ */ z(),
			inputTextDelta: /* @__PURE__ */ z()
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("tool-input-available"),
			toolCallId: /* @__PURE__ */ z(),
			toolName: /* @__PURE__ */ z(),
			input: /* @__PURE__ */ B(),
			providerExecuted: /* @__PURE__ */ U(/* @__PURE__ */ Su()),
			providerMetadata: /* @__PURE__ */ U(n),
			toolMetadata: /* @__PURE__ */ U(t),
			dynamic: /* @__PURE__ */ U(/* @__PURE__ */ Su()),
			title: /* @__PURE__ */ U(/* @__PURE__ */ z())
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("tool-input-error"),
			toolCallId: /* @__PURE__ */ z(),
			toolName: /* @__PURE__ */ z(),
			input: /* @__PURE__ */ B(),
			providerExecuted: /* @__PURE__ */ U(/* @__PURE__ */ Su()),
			providerMetadata: /* @__PURE__ */ U(n),
			toolMetadata: /* @__PURE__ */ U(t),
			dynamic: /* @__PURE__ */ U(/* @__PURE__ */ Su()),
			errorText: /* @__PURE__ */ z(),
			title: /* @__PURE__ */ U(/* @__PURE__ */ z())
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("tool-approval-request"),
			approvalId: /* @__PURE__ */ z(),
			toolCallId: /* @__PURE__ */ z(),
			approvalDescriptor: /* @__PURE__ */ U(/* @__PURE__ */ B()),
			inputSchemaInput: /* @__PURE__ */ U(/* @__PURE__ */ B()),
			reason: /* @__PURE__ */ U(/* @__PURE__ */ z()),
			isAutomatic: /* @__PURE__ */ U(/* @__PURE__ */ Su()),
			signature: /* @__PURE__ */ U(/* @__PURE__ */ z())
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("tool-approval-response"),
			approvalId: /* @__PURE__ */ z(),
			approved: /* @__PURE__ */ Su(),
			reason: /* @__PURE__ */ U(/* @__PURE__ */ z()),
			providerExecuted: /* @__PURE__ */ U(/* @__PURE__ */ Su()),
			providerMetadata: /* @__PURE__ */ U(n)
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("tool-output-available"),
			toolCallId: /* @__PURE__ */ z(),
			output: /* @__PURE__ */ B(),
			providerExecuted: /* @__PURE__ */ U(/* @__PURE__ */ Su()),
			providerMetadata: /* @__PURE__ */ U(n),
			toolMetadata: /* @__PURE__ */ U(t),
			dynamic: /* @__PURE__ */ U(/* @__PURE__ */ Su()),
			preliminary: /* @__PURE__ */ U(/* @__PURE__ */ Su())
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("tool-output-error"),
			toolCallId: /* @__PURE__ */ z(),
			errorText: /* @__PURE__ */ z(),
			providerExecuted: /* @__PURE__ */ U(/* @__PURE__ */ Su()),
			providerMetadata: /* @__PURE__ */ U(n),
			toolMetadata: /* @__PURE__ */ U(t),
			dynamic: /* @__PURE__ */ U(/* @__PURE__ */ Su())
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("tool-output-denied"),
			toolCallId: /* @__PURE__ */ z()
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("reasoning-start"),
			id: /* @__PURE__ */ z(),
			providerMetadata: /* @__PURE__ */ U(n)
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("reasoning-delta"),
			id: /* @__PURE__ */ z(),
			delta: /* @__PURE__ */ z(),
			providerMetadata: /* @__PURE__ */ U(n)
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("reasoning-end"),
			id: /* @__PURE__ */ z(),
			providerMetadata: /* @__PURE__ */ U(n)
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("custom"),
			kind: /* @__PURE__ */ pd(/* @__PURE__ */ z(), /* @__PURE__ */ ud((e) => e)),
			providerMetadata: /* @__PURE__ */ U(n)
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("source-url"),
			sourceId: /* @__PURE__ */ z(),
			url: /* @__PURE__ */ z(),
			title: /* @__PURE__ */ U(/* @__PURE__ */ z()),
			providerMetadata: /* @__PURE__ */ U(n)
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("source-document"),
			sourceId: /* @__PURE__ */ z(),
			mediaType: /* @__PURE__ */ z(),
			title: /* @__PURE__ */ z(),
			filename: /* @__PURE__ */ U(/* @__PURE__ */ z()),
			providerMetadata: /* @__PURE__ */ U(n)
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("file"),
			filename: /* @__PURE__ */ U(/* @__PURE__ */ z()),
			url: /* @__PURE__ */ z(),
			mediaType: /* @__PURE__ */ z(),
			providerMetadata: /* @__PURE__ */ U(n)
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("reasoning-file"),
			url: /* @__PURE__ */ z(),
			mediaType: /* @__PURE__ */ z(),
			providerMetadata: /* @__PURE__ */ U(n)
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("steering-message"),
			id: /* @__PURE__ */ z(),
			parts: /* @__PURE__ */ Tu(/* @__PURE__ */ nd([/* @__PURE__ */ V({
				type: /* @__PURE__ */ H("text"),
				text: /* @__PURE__ */ z(),
				providerMetadata: /* @__PURE__ */ U(n)
			}), /* @__PURE__ */ V({
				type: /* @__PURE__ */ H("file"),
				mediaType: /* @__PURE__ */ z(),
				url: /* @__PURE__ */ z(),
				filename: /* @__PURE__ */ U(/* @__PURE__ */ z()),
				providerReference: /* @__PURE__ */ U(/* @__PURE__ */ ad(/* @__PURE__ */ z(), /* @__PURE__ */ z())),
				providerMetadata: /* @__PURE__ */ U(n)
			})]))
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ hd((e) => typeof e == "string" && e.startsWith("data-"), { message: "Type must start with \"data-\"" }),
			id: /* @__PURE__ */ U(/* @__PURE__ */ z()),
			data: /* @__PURE__ */ B(),
			transient: /* @__PURE__ */ U(/* @__PURE__ */ Su())
		}),
		/* @__PURE__ */ V({ type: /* @__PURE__ */ H("start-step") }),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("finish-step"),
			...function(e) {
				let t = /* @__PURE__ */ ed({
					type: /* @__PURE__ */ H("tool-result"),
					toolCallId: /* @__PURE__ */ z(),
					toolName: /* @__PURE__ */ z(),
					output: /* @__PURE__ */ ed({
						type: /* @__PURE__ */ H("text"),
						value: /* @__PURE__ */ z()
					}),
					providerOptions: /* @__PURE__ */ U(e)
				}), n = /* @__PURE__ */ z();
				return {
					runningToolResults: /* @__PURE__ */ U(hf(() => t)),
					lateToolCallIds: /* @__PURE__ */ U(hf(() => n))
				};
			}(n)
		}),
		/* @__PURE__ */ V({ type: /* @__PURE__ */ H("reset-step") }),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("start"),
			messageId: /* @__PURE__ */ U(/* @__PURE__ */ z()),
			messageMetadata: /* @__PURE__ */ U(/* @__PURE__ */ B())
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("finish"),
			finishReason: /* @__PURE__ */ U(/* @__PURE__ */ sd([
				"stop",
				"length",
				"content-filter",
				"tool-calls",
				"error",
				"interrupted",
				"other"
			])),
			messageMetadata: /* @__PURE__ */ U(/* @__PURE__ */ B())
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("abort"),
			reason: /* @__PURE__ */ U(/* @__PURE__ */ z())
		}),
		/* @__PURE__ */ V({
			type: /* @__PURE__ */ H("message-metadata"),
			messageMetadata: /* @__PURE__ */ B()
		})
	]));
});
function _f(e) {
	return e.type.startsWith("data-");
}
// node_modules/ai/dist/default-chat-transport-3ae00723.js
async function vf({ response: e, url: t, fallbackMessage: n }) {
	let r = await e.text();
	return new ra({
		message: r || n,
		url: t,
		requestBodyValues: void 0,
		statusCode: e.status,
		responseBody: r
	});
}
var yf = class {
	constructor({ api: e = "/api/chat", credentials: t, headers: n, body: r, fetch: i, prepareSendMessagesRequest: a, prepareReconnectToStreamRequest: o }) {
		this.api = e, this.credentials = t, this.headers = n, this.body = r, this.fetch = i, this.prepareSendMessagesRequest = a, this.prepareReconnectToStreamRequest = o;
	}
	async sendMessages({ abortSignal: e, ...t }) {
		let n = await co(this.body), r = await co(this.headers), i = await co(this.credentials), a = {
			...eo(r),
			...eo(t.headers)
		}, o = await this.prepareSendMessagesRequest?.({
			api: this.api,
			id: t.chatId,
			messages: t.messages,
			body: {
				...n,
				...t.body
			},
			headers: a,
			credentials: i,
			requestMetadata: t.metadata,
			trigger: t.trigger,
			messageId: t.messageId
		}), s = o?.api ?? this.api, c = o?.headers === void 0 ? a : eo(o.headers), l = o?.body === void 0 ? {
			...n,
			...t.body,
			id: t.chatId,
			messages: t.messages,
			trigger: t.trigger,
			messageId: t.messageId
		} : o.body, u = o?.credentials ?? i, d = await (this.fetch ?? globalThis.fetch)(s, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				...c
			},
			body: JSON.stringify(l),
			credentials: u,
			signal: e
		});
		if (!d.ok) throw await vf({
			response: d,
			url: s,
			fallbackMessage: "Failed to fetch the chat response."
		});
		if (!d.body) throw new sa({ message: "The response body is empty." });
		return this.processResponseStream(d.body);
	}
	async reconnectToStream(e) {
		let t = await co(this.body), n = await co(this.headers), r = await co(this.credentials), i = {
			...eo(n),
			...eo(e.headers)
		}, a = await this.prepareReconnectToStreamRequest?.({
			api: this.api,
			id: e.chatId,
			body: {
				...t,
				...e.body
			},
			headers: i,
			credentials: r,
			requestMetadata: e.metadata
		}), o = a?.api;
		if (o == null) {
			if (e.chatId === "." || e.chatId === "..") throw new yd({
				parameter: "chatId",
				value: e.chatId,
				message: "Chat IDs must not be \".\" or \"..\" when using the default reconnect URL."
			});
			o = function(e, t) {
				let n = e.search(/[?#]/), r = n === -1 ? e : e.slice(0, n), i = n === -1 ? "" : e.slice(n);
				return `${r.endsWith("/") && t.startsWith("/") ? r.slice(0, -1) : r}${t}${i}`;
			}(this.api, `/${encodeURIComponent(e.chatId)}/stream`);
		}
		let s = a?.headers === void 0 ? i : eo(a.headers), c = a?.credentials ?? r, l = await (this.fetch ?? globalThis.fetch)(o, {
			method: "GET",
			headers: s,
			credentials: c,
			signal: e.abortSignal
		});
		if (l.status === 204) return null;
		if (!l.ok) throw await vf({
			response: l,
			url: o,
			fallbackMessage: "Failed to fetch the chat response."
		});
		if (!l.body) throw new sa({ message: "The response body is empty." });
		return this.processResponseStream(l.body);
	}
}, bf = class extends yf {
	constructor({ resumeStreamIsReplay: e = !0, ...t } = {}) {
		super(t), this.resumeStreamIsReplay = e;
	}
	processResponseStream(e) {
		return mu({
			stream: e,
			schema: gf
		}).pipeThrough(new TransformStream({ async transform(e, t) {
			if (!e.success) throw e.error;
			t.enqueue(e.value);
		} }));
	}
};
TransformStream;
function xf(e) {
	return e.type === "step-start";
}
function Sf({ lastMessage: e, messageId: t }) {
	let n = e?.role === "assistant" ? e : {
		id: t,
		metadata: void 0,
		role: "assistant",
		parts: []
	}, r = af(), i = n.parts.findLastIndex(xf), a = 0;
	for (let e of n.parts.slice(i + 1)) {
		if (!cf(e)) continue;
		let t = a;
		of(e) && a++, e.state === "input-streaming" && (r[e.toolCallId] = {
			text: e.rawInput ?? "",
			inputEncoding: e.inputEncoding,
			index: t,
			toolName: e.type === "dynamic-tool" ? e.toolName : lf(e),
			dynamic: e.type === "dynamic-tool",
			title: e.title,
			toolMetadata: e.toolMetadata
		});
	}
	return {
		message: n,
		activeTextParts: af(),
		activeReasoningParts: af(),
		partialToolCalls: r
	};
}
function Cf({ stream: e, messageMetadataSchema: t, dataPartSchemas: n, runUpdateMessageJob: r, onError: i, onToolCall: a, onData: o, resetStateOnMessageIdChange: s = !1, resetStateOnFirstMessageStart: c = !1 }) {
	let l = !0;
	return e.pipeThrough(new TransformStream({ async transform(e, u) {
		await r(async ({ state: r, write: d }) => {
			function f() {
				let e = r.message.parts, t = e.findLastIndex(xf);
				return e.slice(t + 1);
			}
			function p(e) {
				let t = f().filter(cf).find((t) => t.toolCallId === e);
				if (t == null) {
					let n = r.message.parts;
					for (let r = n.length - 1; r >= 0; r--) {
						let i = n[r];
						if (cf(i) && i.toolCallId === e) {
							t = i;
							break;
						}
					}
				}
				if (t == null) throw new Cd({
					chunkType: "tool-invocation",
					chunkId: e,
					message: `No tool invocation found for tool call ID "${e}".`
				});
				return t;
			}
			function m(e) {
				let t = r.message.parts.filter(cf).find((t) => t.approval?.id === e);
				if (t == null) throw new Cd({
					chunkType: "tool-approval-response",
					chunkId: e,
					message: `No tool invocation found for approval ID "${e}".`
				});
				return t;
			}
			function h(e, t) {
				let n = t ?? f().find((t) => of(t) && t.toolCallId === e.toolCallId), i = n;
				if (n != null) {
					n.state = e.state, i.type = `tool-${e.toolName}`, i.input = e.input, i.output = e.output, i.errorText = e.errorText, i.rawInput = e.rawInput, e.inputEncoding == null ? delete i.inputEncoding : i.inputEncoding = e.inputEncoding, i.preliminary = e.preliminary, e.title !== void 0 && (i.title = e.title), e.toolMetadata !== void 0 && (i.toolMetadata = e.toolMetadata), i.providerExecuted = e.providerExecuted ?? n.providerExecuted;
					let t = e.providerMetadata;
					if (t != null) {
						if (e.state === "output-available" || e.state === "output-error") {
							let e = n;
							e.resultProviderMetadata = t;
						} else n.callProviderMetadata = t;
					}
				} else r.message.parts.push({
					type: `tool-${e.toolName}`,
					toolCallId: e.toolCallId,
					state: e.state,
					title: e.title,
					...e.toolMetadata === void 0 ? {} : { toolMetadata: e.toolMetadata },
					input: e.input,
					...e.inputEncoding == null ? {} : { inputEncoding: e.inputEncoding },
					output: e.output,
					rawInput: e.rawInput,
					errorText: e.errorText,
					providerExecuted: e.providerExecuted,
					preliminary: e.preliminary,
					...e.providerMetadata != null && (e.state === "output-available" || e.state === "output-error") ? { resultProviderMetadata: e.providerMetadata } : {},
					...e.providerMetadata != null && e.state !== "output-available" && e.state !== "output-error" ? { callProviderMetadata: e.providerMetadata } : {}
				});
			}
			function g(e, t) {
				let n = t ?? f().find((t) => t.type === "dynamic-tool" && t.toolCallId === e.toolCallId), i = n;
				if (n != null) {
					n.state = e.state, i.toolName = e.toolName, i.input = e.input, i.output = e.output, i.errorText = e.errorText, i.rawInput = e.rawInput, e.inputEncoding == null ? delete i.inputEncoding : i.inputEncoding = e.inputEncoding, i.preliminary = e.preliminary, e.title !== void 0 && (i.title = e.title), e.toolMetadata !== void 0 && (i.toolMetadata = e.toolMetadata), i.providerExecuted = e.providerExecuted ?? n.providerExecuted;
					let t = e.providerMetadata;
					if (t != null) {
						if (e.state === "output-available" || e.state === "output-error") {
							let e = n;
							e.resultProviderMetadata = t;
						} else n.callProviderMetadata = t;
					}
				} else r.message.parts.push({
					type: "dynamic-tool",
					toolName: e.toolName,
					toolCallId: e.toolCallId,
					state: e.state,
					input: e.input,
					...e.inputEncoding == null ? {} : { inputEncoding: e.inputEncoding },
					output: e.output,
					errorText: e.errorText,
					preliminary: e.preliminary,
					providerExecuted: e.providerExecuted,
					title: e.title,
					...e.toolMetadata === void 0 ? {} : { toolMetadata: e.toolMetadata },
					...e.providerMetadata != null && (e.state === "output-available" || e.state === "output-error") ? { resultProviderMetadata: e.providerMetadata } : {},
					...e.providerMetadata != null && e.state !== "output-available" && e.state !== "output-error" ? { callProviderMetadata: e.providerMetadata } : {}
				});
			}
			async function _(e) {
				if (e != null) {
					let n = r.message.metadata == null ? e : wd(r.message.metadata, e);
					t != null && await uu({
						value: n,
						schema: t,
						context: {
							field: "message.metadata",
							entityId: r.message.id
						}
					}), r.message.metadata = n;
				}
			}
			switch (e.type) {
				case "text-start": {
					let t = {
						type: "text",
						text: "",
						providerMetadata: e.providerMetadata,
						state: "streaming"
					};
					r.activeTextParts[e.id] = t, r.message.parts.push(t), d();
					break;
				}
				case "text-delta": {
					let t = r.activeTextParts[e.id];
					if (t == null) throw new Cd({
						chunkType: "text-delta",
						chunkId: e.id,
						message: `Received text-delta for missing text part with ID "${e.id}". Ensure a "text-start" chunk is sent before any "text-delta" chunks.`
					});
					t.text += e.delta, t.providerMetadata = e.providerMetadata ?? t.providerMetadata, d();
					break;
				}
				case "text-end": {
					let t = r.activeTextParts[e.id];
					if (t == null) throw new Cd({
						chunkType: "text-end",
						chunkId: e.id,
						message: `Received text-end for missing text part with ID "${e.id}". Ensure a "text-start" chunk is sent before any "text-end" chunks.`
					});
					t.state = "done", e.citations != null && (t.citations = e.citations), t.providerMetadata = e.providerMetadata ?? t.providerMetadata, delete r.activeTextParts[e.id], d();
					break;
				}
				case "custom": {
					let t = {
						type: "custom",
						kind: e.kind,
						providerMetadata: e.providerMetadata
					};
					r.message.parts.push(t), d();
					break;
				}
				case "reasoning-start": {
					let t = {
						type: "reasoning",
						id: e.id,
						text: "",
						providerMetadata: e.providerMetadata,
						state: "streaming"
					};
					r.activeReasoningParts[e.id] = t, r.message.parts.push(t), d();
					break;
				}
				case "reasoning-delta": {
					let t = r.activeReasoningParts[e.id];
					if (t == null) throw new Cd({
						chunkType: "reasoning-delta",
						chunkId: e.id,
						message: `Received reasoning-delta for missing reasoning part with ID "${e.id}". Ensure a "reasoning-start" chunk is sent before any "reasoning-delta" chunks.`
					});
					t.text += e.delta, t.providerMetadata = e.providerMetadata ?? t.providerMetadata, d();
					break;
				}
				case "reasoning-end": {
					let t = r.activeReasoningParts[e.id];
					if (t == null) throw new Cd({
						chunkType: "reasoning-end",
						chunkId: e.id,
						message: `Received reasoning-end for missing reasoning part with ID "${e.id}". Ensure a "reasoning-start" chunk is sent before any "reasoning-end" chunks.`
					});
					t.providerMetadata = e.providerMetadata ?? t.providerMetadata, t.state = "done", delete r.activeReasoningParts[e.id], d();
					break;
				}
				case "file":
				case "reasoning-file":
					r.message.parts.push({
						type: e.type,
						mediaType: e.mediaType,
						url: e.url,
						...e.type === "file" && e.filename != null ? { filename: e.filename } : {},
						...e.providerMetadata == null ? {} : { providerMetadata: e.providerMetadata }
					}), d();
					break;
				case "source-url":
					r.message.parts.push({
						type: "source-url",
						sourceId: e.sourceId,
						url: e.url,
						title: e.title,
						providerMetadata: e.providerMetadata
					}), d();
					break;
				case "source-document":
					r.message.parts.push({
						type: "source-document",
						sourceId: e.sourceId,
						mediaType: e.mediaType,
						title: e.title,
						filename: e.filename,
						providerMetadata: e.providerMetadata
					}), d();
					break;
				case "tool-input-start": {
					let t = f().filter(of);
					r.partialToolCalls[e.toolCallId] = {
						text: "",
						inputEncoding: e.inputEncoding,
						toolName: e.toolName,
						index: t.length,
						dynamic: e.dynamic,
						title: e.title,
						toolMetadata: e.toolMetadata
					}, e.dynamic ? g({
						toolCallId: e.toolCallId,
						toolName: e.toolName,
						state: "input-streaming",
						inputEncoding: e.inputEncoding,
						input: void 0,
						providerExecuted: e.providerExecuted,
						title: e.title,
						toolMetadata: e.toolMetadata,
						providerMetadata: e.providerMetadata
					}) : h({
						toolCallId: e.toolCallId,
						toolName: e.toolName,
						state: "input-streaming",
						inputEncoding: e.inputEncoding,
						input: void 0,
						providerExecuted: e.providerExecuted,
						title: e.title,
						toolMetadata: e.toolMetadata,
						providerMetadata: e.providerMetadata
					}), d();
					break;
				}
				case "tool-input-delta": {
					let t = r.partialToolCalls[e.toolCallId];
					if (t == null) throw new Cd({
						chunkType: "tool-input-delta",
						chunkId: e.toolCallId,
						message: `Received tool-input-delta for missing tool call with ID "${e.toolCallId}". Ensure a "tool-input-start" chunk is sent before any "tool-input-delta" chunks.`
					});
					t.text += e.inputTextDelta;
					let n = t.inputEncoding === "text" ? t.text : (await Td(t.text)).value;
					t.dynamic ? g({
						toolCallId: e.toolCallId,
						toolName: t.toolName,
						state: "input-streaming",
						inputEncoding: t.inputEncoding,
						input: n,
						rawInput: t.text,
						title: t.title,
						toolMetadata: t.toolMetadata
					}) : h({
						toolCallId: e.toolCallId,
						toolName: t.toolName,
						state: "input-streaming",
						inputEncoding: t.inputEncoding,
						input: n,
						rawInput: t.text,
						title: t.title,
						toolMetadata: t.toolMetadata
					}), d();
					break;
				}
				case "tool-input-available":
					e.dynamic ? g({
						toolCallId: e.toolCallId,
						toolName: e.toolName,
						state: "input-available",
						input: e.input,
						providerExecuted: e.providerExecuted,
						providerMetadata: e.providerMetadata,
						title: e.title,
						toolMetadata: e.toolMetadata
					}) : h({
						toolCallId: e.toolCallId,
						toolName: e.toolName,
						state: "input-available",
						input: e.input,
						providerExecuted: e.providerExecuted,
						providerMetadata: e.providerMetadata,
						title: e.title,
						toolMetadata: e.toolMetadata
					}), d(), a && !e.providerExecuted && await a({ toolCall: e });
					break;
				case "tool-input-error": {
					let t = f().filter(cf).find((t) => t.toolCallId === e.toolCallId);
					(t == null ? e.dynamic : t.type === "dynamic-tool") ? g({
						toolCallId: e.toolCallId,
						toolName: e.toolName,
						state: "output-error",
						input: e.input,
						errorText: e.errorText,
						providerExecuted: e.providerExecuted,
						providerMetadata: e.providerMetadata,
						toolMetadata: e.toolMetadata
					}) : h({
						toolCallId: e.toolCallId,
						toolName: e.toolName,
						state: "output-error",
						input: e.input,
						errorText: e.errorText,
						providerExecuted: e.providerExecuted,
						providerMetadata: e.providerMetadata,
						toolMetadata: e.toolMetadata
					}), d();
					break;
				}
				case "tool-approval-request": {
					let t = p(e.toolCallId);
					t.state = "approval-requested", t.approval = {
						id: e.approvalId,
						...e.approvalDescriptor == null ? {} : { descriptor: e.approvalDescriptor },
						...Object.prototype.hasOwnProperty.call(e, "inputSchemaInput") ? { inputSchemaInput: e.inputSchemaInput } : {},
						...e.reason == null ? {} : { requestReason: e.reason },
						...e.isAutomatic === !0 ? { isAutomatic: !0 } : {},
						...e.signature == null ? {} : { signature: e.signature }
					}, d();
					break;
				}
				case "tool-approval-response": {
					let t = m(e.approvalId), n = t.approval == null ? { id: e.approvalId } : t.approval;
					t.state = "approval-responded", t.approval = {
						...n,
						id: e.approvalId,
						approved: e.approved,
						...e.reason == null ? {} : { reason: e.reason }
					}, e.providerExecuted != null && (t.providerExecuted = e.providerExecuted), e.providerMetadata != null && (t.callProviderMetadata = e.providerMetadata), d();
					break;
				}
				case "tool-output-denied": {
					let t = p(e.toolCallId);
					t.state = "output-denied", d();
					break;
				}
				case "tool-output-available":
				case "tool-output-error": {
					let t = p(e.toolCallId), n = {
						toolCallId: e.toolCallId,
						input: t.input,
						providerExecuted: e.providerExecuted,
						providerMetadata: e.providerMetadata,
						title: t.title,
						toolMetadata: e.toolMetadata ?? t.toolMetadata,
						...e.type === "tool-output-available" ? {
							state: "output-available",
							output: e.output,
							preliminary: e.preliminary
						} : {
							state: "output-error",
							errorText: e.errorText,
							...t.type !== "dynamic-tool" && "rawInput" in t ? { rawInput: t.rawInput } : {}
						}
					};
					t.type === "dynamic-tool" ? g({
						...n,
						toolName: t.toolName
					}, t) : h({
						...n,
						toolName: lf(t)
					}, t), d();
					break;
				}
				case "steering-message":
					r.message.parts.push({
						type: "steering-message",
						id: e.id,
						parts: e.parts
					}), d();
					break;
				case "start-step":
					r.message.parts.push({ type: "step-start" });
					break;
				case "finish-step": {
					let { runningToolResults: t, lateToolCallIds: n } = e;
					if (t || n) {
						let e = r.message.parts, i = (t = e.length) => e.findLast((e, n) => n < t && xf(e));
						for (let n of t ?? []) {
							let t = i(e.findLastIndex((e) => cf(e) && e.toolCallId === n.toolCallId));
							t && (t.runningToolResults ??= []).push(n);
						}
						if (n) {
							let e = i();
							e && (e.lateToolCallIds ??= []).push(...n);
						}
						d();
					}
					break;
				}
				case "reset-step": {
					let e = f();
					r.activeTextParts = af(), r.activeReasoningParts = af(), r.partialToolCalls = af(), e.length > 0 && (r.message.parts.splice(r.message.parts.length - e.length, e.length), d());
					break;
				}
				case "start": {
					let t = c && l || s && e.messageId != null && e.messageId !== r.message.id;
					l = !1, t && Object.assign(r, Sf({
						lastMessage: void 0,
						messageId: e.messageId ?? r.message.id
					}), { finishReason: void 0 }), e.messageId != null && (r.message.id = e.messageId), await _(e.messageMetadata), (t || e.messageId != null || e.messageMetadata != null) && d({ updateStatus: !1 });
					break;
				}
				case "finish":
					e.finishReason != null && (r.finishReason = e.finishReason), await _(e.messageMetadata), e.messageMetadata != null && d();
					break;
				case "message-metadata":
					await _(e.messageMetadata), e.messageMetadata != null && d();
					break;
				case "error":
					i?.(Error(e.errorText));
					break;
				default: if (_f(e)) {
					let t = n?.[e.type.slice(5)];
					if (t != null) {
						let n = r.message.parts.findIndex((t) => "id" in t && "data" in t && t.id === e.id && t.type === e.type), i = n >= 0 ? n : r.message.parts.length;
						await uu({
							value: e.data,
							schema: t,
							context: {
								field: `message.parts[${i}].data`,
								entityName: e.type,
								entityId: e.id
							}
						});
					}
					let i = e;
					if (i.transient) {
						o?.(i);
						break;
					}
					let a = i.id == null ? void 0 : r.message.parts.find((e) => i.type === e.type && i.id === e.id);
					a == null ? r.message.parts.push(i) : a.data = i.data, o?.(i), d();
				}
			}
			u.enqueue(e);
		});
	} }));
}
var wf = class {
	get id() {
		return this._id ??= this.generateId();
	}
	constructor({ generateId: e = ro, id: t, transport: n = new bf(), messageMetadataSchema: r, dataPartSchemas: i, state: a, onError: o, onToolCall: s, onFinish: c, onData: l, sendAutomaticallyWhen: u, experimental_queue: d = !1 }) {
		this.queuedMessagesFallback = [], this.queuedMessageOptions = /* @__PURE__ */ new Map(), this.isQueuePaused = !1, this.pendingAutomaticDecisions = [], this.pendingMessagePreparations = /* @__PURE__ */ new Set(), this.interruptedMessageIds = /* @__PURE__ */ new Set(), this.activeResponse = void 0, this.activeResumeRequest = void 0, this.resumableStreamState = void 0, this.jobExecutor = new pf(), this.activeStopCount = 0, this.stopGeneration = 0, this.experimental_removeQueuedMessage = (e) => {
			this.queuedMessageOptions.delete(e), this.setQueuedMessages(this.experimental_queuedMessages.filter((t) => t.id !== e));
		}, this.experimental_sendQueuedMessageNow = async (e) => {
			let t = this.experimental_queuedMessages.find((t) => t.id === e);
			if (t == null) return;
			this.setQueuedMessages([t, ...this.experimental_queuedMessages.filter((t) => t.id !== e)]);
			let n = this.stopGeneration + 1;
			await this.stop(), n === this.stopGeneration && await this.resumeQueue({
				skipWaitForUser: !0,
				options: this.queuedMessageOptions.get(e)
			});
		}, this.sendMessage = async (e, t) => {
			if (e == null) {
				let e = this.pendingApprovalMessageId;
				if (e == null) {
					e = this.lastMessage?.id;
					for (let t = this.state.messages.length - 1; t >= 0; t--) {
						let n = this.state.messages[t];
						if (n.role === "assistant" && n.parts.some((e) => cf(e) && e.state === "approval-responded")) {
							e = n.id;
							break;
						}
					}
				}
				let n = e != null && e === this.pendingApprovalMessageId ? this.state.messages.findIndex((t) => t.id === e) : -1;
				await this.makeRequestForToolApproval({
					messageId: e,
					messageIndex: n,
					...t
				});
				return;
			}
			let n;
			if ("text" in e || "files" in e) {
				let t = new AbortController(), r;
				this.pendingMessagePreparations.add(t);
				try {
					r = Array.isArray(e.files) ? e.files : await mf(e.files);
				} finally {
					this.pendingMessagePreparations.delete(t);
				}
				if (t.signal.aborted) return;
				n = { parts: [...r, ..."text" in e && e.text != null ? [{
					type: "text",
					text: e.text
				}] : []] };
			} else n = e;
			if (this.queueEnabled && e.messageId == null && (this.isRequestInProgress() || this.isWaitingForUser() || this.experimental_queuedMessages.length > 0)) {
				let r = {
					...n,
					id: n.id ?? this.generateId(),
					role: n.role ?? "user",
					metadata: e.metadata
				};
				t != null && this.queuedMessageOptions.set(r.id, t), this.setQueuedMessages([...this.experimental_queuedMessages, r]), await this.resumeQueue({
					skipWaitForUser: this.isQueuePaused,
					options: t
				});
			} else {
				if (e.messageId != null) {
					let t = this.clearQueueForHistoryChange();
					t != null && await t;
					let r = this.state.messages.findIndex((t) => t.id === e.messageId);
					if (r === -1) throw new yd({
						parameter: "message.messageId",
						value: e.messageId,
						message: `message with id ${e.messageId} not found`
					});
					if (this.state.messages[r].role !== "user") throw new yd({
						parameter: "message.messageId",
						value: e.messageId,
						message: `message with id ${e.messageId} is not a user message`
					});
					this.state.messages = this.state.messages.slice(0, r + 1), this.state.replaceMessage(r, {
						id: e.messageId,
						...n,
						role: n.role ?? "user",
						metadata: e.metadata
					});
				} else this.state.pushMessage({
					...n,
					id: n.id ?? this.generateId(),
					role: n.role ?? "user",
					metadata: e.metadata
				});
				this.isQueuePaused = !1, await this.makeRequest({
					trigger: "submit-message",
					messageId: e.messageId,
					...t
				});
			}
		}, this.regenerate = async ({ messageId: e, ...t } = {}) => {
			let n = this.clearQueueForHistoryChange();
			n != null && await n;
			let r = e == null ? this.state.messages.length - 1 : this.state.messages.findIndex((t) => t.id === e);
			if (r === -1) throw new yd({
				parameter: "messageId",
				value: e,
				message: `message ${e} not found`
			});
			this.state.messages = this.state.messages.slice(0, this.messages[r].role === "assistant" ? r : r + 1), await this.makeRequest({
				trigger: "regenerate-message",
				messageId: e,
				...t
			});
		}, this.resumeStream = async (e = {}) => {
			await this.makeRequest({
				trigger: "resume-stream",
				...e
			});
		}, this["~resumeStreamIfDisconnected"] = async ({ shouldResume: e = () => !0 } = {}) => {
			let t = this.activeResponse;
			this.resumableStreamState == null && t != null && (await t.completionPromise, this.resumableStreamState !== t.state) || this.resumableStreamState != null && e() && await this.resumeStream();
		}, this.clearError = () => {
			this.status === "error" && (this.state.error = void 0, this.setStatus({ status: "ready" }));
		}, this.addToolApprovalResponse = async ({ id: e, approved: t, reason: n, options: r }) => this.jobExecutor.run(async () => {
			let i = this.stopGeneration, a = this.state.messages, o = (r) => cf(r) && r.state === "approval-requested" && r.approval.id === e ? {
				...r,
				state: "approval-responded",
				approval: {
					...r.approval,
					id: e,
					approved: t,
					reason: n
				}
			} : r, s = a.findIndex((t) => t.parts.some((t) => cf(t) && t.state === "approval-requested" && t.approval.id === e));
			if (s !== -1) {
				let e = a[s];
				this.state.replaceMessage(s, {
					...e,
					parts: e.parts.map(o)
				}), this.pendingApprovalMessageId = e.id;
			}
			if (this.activeResponse && (this.activeResponse.state.message.parts = this.activeResponse.state.message.parts.map(o)), s !== -1 && this.status !== "streaming" && this.status !== "submitted" && this.sendAutomaticallyWhen) {
				let e = await this.shouldSendAutomatically(a[s].id);
				if (e) {
					this.runAutomaticRequest(() => {
						let e = s === -1 ? this.lastMessage?.id : a[s].id;
						return this.makeRequestForToolApproval({
							messageId: e,
							messageIndex: s,
							...r
						});
					}, e);
					return;
				}
			}
			this.settleQueue({ stopGeneration: i });
		}), this.addToolOutput = async ({ state: e, toolCallId: t, output: n, errorText: r, options: i }) => this.jobExecutor.run(async () => {
			let a = this.stopGeneration, o = this.state.messages, s = (i) => {
				if (!cf(i) || i.toolCallId !== t) return i;
				let { approval: a, ...o } = i, s = a?.approved === !0 ? { approval: {
					...a,
					approved: a.approved
				} } : {};
				return e === "output-error" ? {
					...o,
					...s,
					state: e,
					input: i.input,
					output: void 0,
					errorText: r
				} : {
					...o,
					...s,
					state: "output-available",
					input: i.input,
					output: n,
					errorText: void 0
				};
			}, c = o.findIndex((e) => e.parts.some((e) => cf(e) && e.toolCallId === t));
			if (c !== -1) {
				let e = o[c];
				this.state.replaceMessage(c, {
					...e,
					parts: e.parts.map(s)
				});
			}
			if (this.activeResponse && (this.activeResponse.state.message.parts = this.activeResponse.state.message.parts.map(s)), c !== -1 && this.status !== "streaming" && this.status !== "submitted" && this.sendAutomaticallyWhen) {
				let e = await this.shouldSendAutomatically(o[c].id);
				if (e) {
					this.runAutomaticRequest(() => this.makeRequest({
						trigger: "submit-message",
						messageId: o[c].id,
						...i
					}), e);
					return;
				}
			}
			this.settleQueue({ stopGeneration: a });
		}), this.addToolResult = this.addToolOutput, this.stop = async () => {
			this.activeStopCount++, this.stopGeneration++, this.deferredApprovalSend = void 0;
			try {
				let e = this.activeResumeRequest, t = this.activeResponse;
				for (let e of this.pendingMessagePreparations) e.abort();
				e?.abortController.abort(), t?.abortController.abort(), await Promise.all([e?.completionPromise, t?.completionPromise]), await this.jobExecutor.waitForIdle(), this.isQueuePaused = !0;
			} finally {
				this.activeStopCount--;
			}
		}, this.dispose = async () => {
			await this.stop(), this.transport.close?.();
		}, this._id = t, this.transport = n, this.generateId = e, this.messageMetadataSchema = r, this.dataPartSchemas = i, this.state = a, this.onError = o, this.onToolCall = s, this.onFinish = c, this.onData = l, this.sendAutomaticallyWhen = u, this.queueEnabled = d;
	}
	get status() {
		return this.state.status;
	}
	setStatus({ status: e, error: t }) {
		this.status === e ? this.error !== t && (this.state.error = t) : (this.state.status = e, this.state.error = t);
	}
	get error() {
		return this.state.error;
	}
	get messages() {
		return this.state.messages;
	}
	get lastMessage() {
		return this.state.messages[this.state.messages.length - 1];
	}
	get experimental_queuedMessages() {
		return this.state.experimental_queuedMessages ?? this.queuedMessagesFallback;
	}
	setQueuedMessages(e) {
		"experimental_queuedMessages" in this.state ? this.state.experimental_queuedMessages = e : this.queuedMessagesFallback = e;
	}
	async resumeQueue({ skipWaitForUser: e, options: t }) {
		if (this.isQueuePaused = !1, this.hasUnsentApprovalResponse()) {
			if (!this.isRequestInProgress()) {
				await this.sendMessage(void 0, t);
				return;
			}
			this.deferredApprovalSend = { options: t };
		}
		await this.settleQueue({ skipWaitForUser: e });
	}
	clearQueueForHistoryChange() {
		if (this.queueEnabled && (this.queuedMessageOptions.clear(), this.setQueuedMessages([]), this.deferredApprovalSend = void 0, this.isRequestInProgress())) return this.stop();
	}
	isRequestInProgress() {
		return this.pendingAutomaticDecisions.includes(this.stopGeneration) || this.activeResponse != null || this.status === "submitted" || this.status === "streaming";
	}
	isWaitingForUser() {
		let e = this.lastMessage;
		return e?.role === "assistant" && e.parts.some((e) => cf(e) && (e.state === "approval-requested" || e.state === "approval-responded" || !e.providerExecuted && (e.state === "input-streaming" || e.state === "input-available")));
	}
	hasUnsentApprovalResponse() {
		let e = this.lastMessage;
		return e?.role === "assistant" && e.parts.some((e) => cf(e) && e.state === "approval-responded") && !e.parts.some((e) => cf(e) && (e.state === "approval-requested" || !e.providerExecuted && (e.state === "input-streaming" || e.state === "input-available")));
	}
	async settleQueue({ stopGeneration: e = this.stopGeneration, skipWaitForUser: t = !1 } = {}) {
		if (this.isQueuePaused || this.isRequestInProgress() || this.activeStopCount > 0 || e !== this.stopGeneration) return;
		let n = this.deferredApprovalSend;
		if (this.deferredApprovalSend = void 0, n != null && this.hasUnsentApprovalResponse()) {
			await this.sendMessage(void 0, n.options);
			return;
		}
		let [r, ...i] = this.experimental_queuedMessages;
		if (r == null || !t && this.isWaitingForUser()) return;
		let a = this.queuedMessageOptions.get(r.id);
		this.queuedMessageOptions.delete(r.id), this.setQueuedMessages(i), this.state.pushMessage(r), await this.makeRequest({
			trigger: "submit-message",
			...a
		});
	}
	set messages(e) {
		this.state.messages = e;
	}
	async shouldSendAutomatically(e = this.lastMessage?.id) {
		let t = (e) => e != null && this.interruptedMessageIds.has(e);
		if (!this.sendAutomaticallyWhen || t(e) || t(this.lastMessage?.id)) return !1;
		let n = this.stopGeneration, r;
		this.pendingAutomaticDecisions.push(n);
		try {
			r = await this.sendAutomaticallyWhen({ messages: this.state.messages });
		} finally {
			this.pendingAutomaticDecisions.splice(this.pendingAutomaticDecisions.indexOf(n), 1);
		}
		return r && !t(e) && !t(this.lastMessage?.id);
	}
	async runAutomaticRequest(e, t) {
		let n = this.stopGeneration, r = this.activeStopCount > 0;
		return !(t ?? await this.shouldSendAutomatically()) || r || n !== this.stopGeneration || this.activeStopCount > 0 ? !1 : (await e(), !0);
	}
	async makeRequestForToolApproval({ messageId: e, messageIndex: t, ...n }) {
		this.deferredApprovalSend = void 0;
		let r = e != null && e === this.pendingApprovalMessageId;
		r && (this.pendingApprovalMessageId = void 0), await this.makeRequest({
			trigger: "submit-message",
			messageId: e,
			...n
		}), r && this.status === "error" && this.pendingApprovalMessageId == null && (this.pendingApprovalMessageId = this.state.messages[t]?.id ?? e);
	}
	async makeRequest(e) {
		let t = function() {
			let e, t;
			return {
				promise: new Promise((n, r) => {
					e = n, t = r;
				}),
				resolve: e,
				reject: t
			};
		}();
		try {
			await this.makeRequestImpl({
				...e,
				completionPromise: t.promise
			});
		} finally {
			t.resolve();
		}
	}
	async makeRequestImpl({ trigger: e, metadata: t, headers: n, body: r, messageId: i, completionPromise: a }) {
		e !== "resume-stream" && (this.resumableStreamState = void 0);
		let o = new AbortController(), s = e === "resume-stream" ? {
			abortController: o,
			completionPromise: a
		} : void 0;
		s && (this.activeResumeRequest?.abortController.abort(), this.activeResumeRequest = s);
		let c = () => s == null || this.activeResumeRequest === s, l = () => {
			this.activeResumeRequest === s && (this.activeResumeRequest = void 0);
		}, u;
		if (e === "resume-stream") try {
			let e = await this.transport.reconnectToStream({
				chatId: this.id,
				abortSignal: o.signal,
				metadata: t,
				headers: n,
				body: r
			});
			if (o.signal.aborted || !c()) {
				await e?.cancel().catch(() => {}), c() && (this.setStatus({ status: "ready" }), this.resumableStreamState = void 0), l();
				return;
			}
			if (e == null) {
				this.setStatus({ status: "ready" }), this.resumableStreamState = void 0, l();
				return;
			}
			u = e;
		} catch (e) {
			if (o.signal.aborted || e.name === "AbortError") {
				c() && (this.setStatus({ status: "ready" }), this.resumableStreamState = void 0), l();
				return;
			}
			if (!c()) return;
			this.onError && e instanceof Error && this.onError(e), this.setStatus({
				status: "error",
				error: e
			}), l();
			return;
		}
		this.setStatus({
			status: "submitted",
			error: void 0
		});
		let d = this.lastMessage, f = e === "submit-message" && i != null ? this.state.messages.findIndex((e) => e.id === i) : this.state.messages.length - 1, p = f === -1 ? d : this.state.messages[f], m = p?.id, h = e === "resume-stream" && p?.role === "assistant" && p.parts.some((e) => cf(e) && (e.state === "input-streaming" || e.state === "input-available" && e.providerExecuted || e.state === "approval-responded")) ? this.state.snapshot(p) : void 0, g = f !== -1 && f < this.state.messages.length - 1 && p?.role === "assistant", _ = !1, v = !1, y = !1, b;
		try {
			let s = {
				state: e === "resume-stream" && this.resumableStreamState != null ? this.resumableStreamState : Sf({
					lastMessage: e === "resume-stream" ? h : e === "regenerate-message" ? void 0 : this.state.snapshot(p),
					messageId: this.generateId()
				}),
				abortController: o,
				completionPromise: a
			}, l;
			if (b = s, s.abortController.signal.addEventListener("abort", () => {
				_ = !0;
			}), this.activeResponse = s, l = e === "resume-stream" ? u : await this.transport.sendMessages({
				chatId: this.id,
				messages: this.state.messages,
				abortSignal: s.abortController.signal,
				metadata: t,
				headers: n,
				body: r,
				trigger: e,
				messageId: i
			}), await df({
				stream: Cf({
					stream: l,
					resetStateOnMessageIdChange: e === "resume-stream",
					resetStateOnFirstMessageStart: e === "resume-stream" && this.transport.resumeStreamIsReplay,
					onToolCall: this.onToolCall,
					onData: this.onData,
					messageMetadataSchema: this.messageMetadataSchema,
					dataPartSchemas: this.dataPartSchemas,
					runUpdateMessageJob: (e) => this.jobExecutor.run(() => s.abortController.signal.aborted ? Promise.resolve() : e({
						state: s.state,
						write: ({ updateStatus: e = !0 } = {}) => {
							if (s.abortController.signal.aborted) return;
							e && this.setStatus({ status: "streaming" });
							let t = this.state.messages.findLastIndex((e) => e.id === s.state.message.id);
							if (t !== -1) this.state.replaceMessage(t, s.state.message);
							else if (g) {
								let e = this.state.messages.findLastIndex((e) => e.id === m);
								e === -1 ? this.state.pushMessage(s.state.message) : this.state.replaceMessage(e, s.state.message);
							} else this.state.pushMessage(s.state.message);
						}
					})),
					onError: (e) => {
						throw e;
					}
				}),
				abortSignal: s.abortController.signal,
				onError: (e) => {
					throw e;
				}
			}), _) return c() && (this.setStatus({ status: "ready" }), this.resumableStreamState === s.state && (this.resumableStreamState = void 0)), null;
			c() && (this.setStatus({ status: "ready" }), this.resumableStreamState === s.state && (this.resumableStreamState = void 0));
		} catch (e) {
			if (_ || e.name === "AbortError") return _ = !0, c() && (this.setStatus({ status: "ready" }), this.resumableStreamState === b?.state && (this.resumableStreamState = void 0)), null;
			if (!c()) return null;
			if (y = !0, e instanceof TypeError) {
				let t = e.message.toLowerCase();
				v = t.includes("fetch") || t.includes("network") || t === "load failed" || t === "error in input stream";
			}
			v ? this.resumableStreamState = b?.state : this.resumableStreamState === b?.state && (this.resumableStreamState = void 0), this.onError && e instanceof Error && this.onError(e), this.setStatus({
				status: "error",
				error: e
			});
		} finally {
			try {
				if (b) {
					let { message: e, finishReason: t } = b.state;
					t === "interrupted" ? this.interruptedMessageIds.add(e.id) : !_ && !y && this.interruptedMessageIds.delete(e.id), this.onFinish?.({
						message: b.state.message,
						messages: this.state.messages,
						isAbort: _,
						isDisconnect: v,
						isError: y,
						finishReason: b.state.finishReason
					});
				}
			} finally {
				(_ || y || b?.state.finishReason === "interrupted") && (this.isQueuePaused = !0), this.activeResponse === b && (this.activeResponse = void 0), l();
			}
		}
		if (!_ && !y && b?.state.finishReason !== "interrupted") {
			let e = this.stopGeneration;
			await this.runAutomaticRequest(() => this.makeRequest({
				trigger: "submit-message",
				messageId: this.lastMessage?.id,
				metadata: t,
				headers: n,
				body: r
			})) || await this.settleQueue({ stopGeneration: e });
		}
	}
}, 
// node_modules/throttleit/index.js
Tf = /* @__PURE__ */ e(((e, t) => {
	t.exports = function(e, t) {
		if (typeof e != "function") throw TypeError(`Expected the first argument to be a \`function\`, got \`${typeof e}\`.`);
		let n, r = 0;
		return function(...i) {
			clearTimeout(n);
			let a = Date.now(), o = t - (a - r);
			o <= 0 ? (r = a, e.apply(this, i)) : n = setTimeout(() => {
				r = Date.now(), e.apply(this, i);
			}, o);
		};
	};
})), 
// node_modules/react/cjs/react-jsx-runtime.production.js
Ef = /* @__PURE__ */ e(((e) => {
	var t = Symbol.for("react.transitional.element");
	function n(e, n, r) {
		var i = null;
		if (r !== void 0 && (i = "" + r), n.key !== void 0 && (i = "" + n.key), "key" in n) for (var a in r = {}, n) a !== "key" && (r[a] = n[a]);
		else r = n;
		return n = r.ref, {
			$$typeof: t,
			type: e,
			key: i,
			ref: n === void 0 ? null : n,
			props: r
		};
	}
	e.jsx = n, e.jsxs = n;
})), 
// node_modules/react/jsx-runtime.js
ep = /* @__PURE__ */ e(((e, t) => {
	t.exports = Ef();
})), 
// node_modules/@ai-sdk/react/dist/index.js
tp = /* @__PURE__ */ t(Tf(), 1), W = ep(), G = class {
	#e;
	#t;
	#n;
	#r;
	#i;
	#a;
	#o;
	#s;
	constructor(e = []) {
		this.#t = "ready", this.#n = void 0, this.#r = [], this.#i = /* @__PURE__ */ new Set(), this.#a = /* @__PURE__ */ new Set(), this.#o = /* @__PURE__ */ new Set(), this.#s = /* @__PURE__ */ new Set(), this.pushMessage = (e) => {
			this.#e = this.#e.concat(e), this.#c();
		}, this.popMessage = () => {
			this.#e = this.#e.slice(0, -1), this.#c();
		}, this.replaceMessage = (e, t) => {
			this.#e = [
				...this.#e.slice(0, e),
				this.snapshot(t),
				...this.#e.slice(e + 1)
			], this.#c();
		}, this.snapshot = (e) => {
			var t;
			if (typeof e != "object" || !e || !("parts" in e) || !Array.isArray(e.parts)) return e;
			let n = {
				...e,
				parts: e.parts.map((e) => ({ ...e }))
			};
			return "metadata" in e && (n.metadata = (t = e.metadata, Array.isArray(t) ? [...t] : typeof t == "object" && t && (Object.getPrototypeOf(t) === Object.prototype || Object.getPrototypeOf(t) === null) ? { ...t } : t)), n;
		}, this["~registerMessagesCallback"] = (e, t) => {
			let n = t ? t == null ? e : (0, tp.default)(e, t) : e;
			return this.#i.add(n), () => {
				this.#i.delete(n);
			};
		}, this["~registerStatusCallback"] = (e) => (this.#o.add(e), () => {
			this.#o.delete(e);
		}), this["~registerErrorCallback"] = (e) => (this.#s.add(e), () => {
			this.#s.delete(e);
		}), this["~registerQueuedMessagesCallback"] = (e) => (this.#a.add(e), () => {
			this.#a.delete(e);
		}), this.#c = () => {
			this.#i.forEach((e) => e());
		}, this.#l = () => {
			this.#o.forEach((e) => e());
		}, this.#u = () => {
			this.#s.forEach((e) => e());
		}, this.#e = e;
	}
	get status() {
		return this.#t;
	}
	set status(e) {
		this.#t = e, this.#l();
	}
	get error() {
		return this.#n;
	}
	set error(e) {
		this.#n = e, this.#u();
	}
	get experimental_queuedMessages() {
		return this.#r;
	}
	set experimental_queuedMessages(e) {
		this.#r = e, this.#a.forEach((e) => e());
	}
	get messages() {
		return this.#e;
	}
	set messages(e) {
		this.#e = [...e], this.#c();
	}
	#c;
	#l;
	#u;
}, K = class extends wf {
	#e;
	constructor({ messages: e, ...t }) {
		let n = new G(e);
		super({
			...t,
			state: n
		}), this["~registerMessagesCallback"] = (e, t) => this.#e["~registerMessagesCallback"](e, t), this["~registerStatusCallback"] = (e) => this.#e["~registerStatusCallback"](e), this["~registerErrorCallback"] = (e) => this.#e["~registerErrorCallback"](e), this["~registerQueuedMessagesCallback"] = (e) => this.#e["~registerQueuedMessagesCallback"](e), this.#e = n;
	}
}, np = /* @__PURE__ */ new WeakMap();
function rp({ chat: e, state: t }) {
	if (document.visibilityState !== "visible" || t.pendingVisibilityResume != null) return;
	let n = () => {
		t.pendingVisibilityResume = void 0;
	};
	t.pendingVisibilityResume = e["~resumeStreamIfDisconnected"]({ shouldResume: () => np.get(e) === t && t.registrations.size > 0 && document.visibilityState === "visible" }).then(n, n);
}
function ip({ chat: e, registration: t }) {
	let n = np.get(e);
	if (n == null) {
		let t = { registrations: /* @__PURE__ */ new Set() };
		if (np.set(e, t), n = t, typeof document < "u") {
			let n = () => rp({
				chat: e,
				state: t
			});
			document.addEventListener("visibilitychange", n), t.cleanupVisibilityListener = () => {
				document.removeEventListener("visibilitychange", n);
			};
		}
	}
	let { registrations: r } = n, i = r.size === 0;
	return r.add(t), i && e.status !== "submitted" && e.status !== "streaming" && e.resumeStream(), () => {
		r.delete(t), r.size === 0 && (n.cleanupVisibilityListener?.(), np.delete(e));
	};
}
function ap(e) {
	return {
		chat: e,
		messages: e.messages,
		status: e.status,
		error: e.error,
		experimental_queuedMessages: e.experimental_queuedMessages
	};
}
function op(e, t) {
	return e.chat === t.chat && e.messages === t.messages && e.status === t.status && e.error === t.error && e.experimental_queuedMessages === t.experimental_queuedMessages;
}
function sp({ throttle: e, experimental_throttle: t, resume: n = !1, ...r } = {}) {
	let i = e ?? t, a = _.useRef({}), o = _.useRef({});
	"chat" in r || (o.current = {
		onToolCall: r.onToolCall,
		onData: r.onData,
		onFinish: r.onFinish,
		onError: r.onError,
		sendAutomaticallyWhen: r.sendAutomaticallyWhen,
		transport: r.transport
	});
	let s, c = () => o.current.transport ?? (s ??= new bf()), l = {
		...r,
		transport: {
			get resumeStreamIsReplay() {
				return c().resumeStreamIsReplay;
			},
			sendMessages: (e) => c().sendMessages(e),
			reconnectToStream: (e) => c().reconnectToStream(e)
		},
		onToolCall: (e) => o.current.onToolCall?.(e),
		onData: (e) => o.current.onData?.(e),
		onFinish: (e) => o.current.onFinish?.(e),
		onError: (e) => o.current.onError?.(e),
		sendAutomaticallyWhen: (e) => o.current.sendAutomaticallyWhen?.(e) ?? !1
	}, u = "chat" in r ? r.chat : r.id, { chat: d, isExternallyManaged: f } = _.useMemo(() => ({
		chat: "chat" in r ? r.chat : new K(l),
		isExternallyManaged: "chat" in r
	}), [u]);
	_.useEffect(() => {
		if (!f) return () => {
			d.stop();
		};
	}, [d, f]);
	let [p, m] = _.useState(() => ap(d));
	p.chat !== d && m(ap(d)), _.useEffect(() => {
		let e = !0, t = () => {
			if (!e) return;
			let t = ap(d);
			m((e) => e.chat !== d || op(e, t) ? e : t);
		}, n = [
			d["~registerMessagesCallback"](t, i),
			d["~registerStatusCallback"](t),
			d["~registerErrorCallback"](t),
			d["~registerQueuedMessagesCallback"](t)
		], r = ap(d);
		return m((e) => op(e, r) ? e : r), () => {
			e = !1, n.forEach((e) => e());
		};
	}, [d, i]);
	let { messages: h, status: g, error: v, experimental_queuedMessages: y } = p, b = _.useCallback((e) => {
		typeof e == "function" && (e = e(d.messages)), d.messages = e;
	}, [d]);
	return _.useEffect(() => {
		if (n) return ip({
			chat: d,
			registration: a.current
		});
	}, [n, d]), {
		get id() {
			return d.id;
		},
		messages: h,
		setMessages: b,
		sendMessage: d.sendMessage,
		regenerate: d.regenerate,
		clearError: d.clearError,
		stop: d.stop,
		error: v,
		resumeStream: d.resumeStream,
		status: g,
		addToolResult: d.addToolOutput,
		addToolOutput: d.addToolOutput,
		addToolApprovalResponse: d.addToolApprovalResponse,
		experimental_queuedMessages: y,
		experimental_removeQueuedMessage: d.experimental_removeQueuedMessage,
		experimental_sendQueuedMessageNow: d.experimental_sendQueuedMessageNow
	};
}
function cp(e, t) {
	if (!t || t.length === 0) return {
		stored: [...e],
		queued: []
	};
	let n = new Set(t), r = [], i = [];
	for (let t of e) (n.has(t.id) ? i : r).push(t);
	return {
		stored: r,
		queued: i
	};
}
function lp(e, t) {
	if (t.length === 0) return e;
	let n = new Set(t.map((e) => e.id));
	return [...e.filter((e) => !n.has(e.id)), ...t];
}
function up(e) {
	let t = "";
	for (let n of e) n.type === "text" && (t += n.text);
	return t;
}
function dp(e, t) {
	if (e.awaitsSeed) return !1;
	let n = t.find((t) => t.id === e.messageId);
	return n ? !up(e.parts).startsWith(up(n.parts)) : !1;
}
function fp(e, t) {
	switch (t.type) {
		case "clear": return {
			state: { status: "idle" },
			isStreaming: !1
		};
		case "resume-fallback": {
			let e = new ci({ messageId: t.messageId });
			return {
				state: {
					status: "observing",
					streamId: t.streamId,
					accumulator: e
				},
				isStreaming: !0
			};
		}
		case "response": {
			let n, r = t.replay === !0 && t.chunkData?.type === "start";
			if (e.status === "idle" || e.streamId !== t.streamId || r) {
				let e = t.continuation === !0 && t.continuationMessageId !== void 0;
				n = new ci({
					messageId: e ? t.continuationMessageId : t.messageId,
					continuation: t.continuation,
					continuationMessageNamed: e
				});
			} else n = e.accumulator;
			t.chunkData && n.applyChunk(t.chunkData);
			let i, a = (e) => dp(n, e) ? e : n.mergeInto(e);
			return t.done ? {
				state: { status: "idle" },
				messagesUpdate: (e) => ui(a(e), n.messageId),
				isStreaming: !1
			} : (t.chunkData && !t.replay ? i = a : t.replayComplete && (i = (e) => n.mergeInto(e)), {
				state: {
					status: "observing",
					streamId: t.streamId,
					accumulator: n
				},
				messagesUpdate: i,
				isStreaming: !0
			});
		}
	}
}
var pp = /* @__PURE__ */ new Set();
function mp(e, t) {
	pp.has(e) || (pp.add(e), console.warn(`[agents/chat] Deprecated: ${t}`));
}
function hp(e) {
	if (!e) return;
	let t = Object.entries(e).filter(([e, t]) => t.execute).map(([e, t]) => (t.inputSchema && !t.parameters && console.warn(`[useAgentChat] Tool "${e}" uses deprecated 'inputSchema'. Please migrate to 'parameters'.`), {
		name: e,
		description: t.description,
		parameters: t.parameters ?? t.inputSchema
	}));
	return t.length > 0 ? t : void 0;
}
var gp = 500, _p = /* @__PURE__ */ new Map();
function vp(e, t, n) {
	if (n.size === 0) return e;
	let r = new Set(e.map((e) => e.id)), i = t.filter((e) => n.has(e.id) && !r.has(e.id));
	return i.length === 0 ? e : [...e, ...i];
}
var yp = [];
function bp({ card: e, onApplied: t, onDismiss: n, onRepropose: r }) {
	let [i, a] = _.useState({ status: "idle" });
	if (!e.verificationValid || !e.proposalId) return /* @__PURE__ */ W.jsxs("div", {
		className: "cc-proposal-card",
		style: { borderColor: "#b42318" },
		children: [/* @__PURE__ */ W.jsx("div", {
			className: "cc-proposal-card__hdr",
			children: /* @__PURE__ */ W.jsx("h4", {
				className: "cc-proposal-card__title",
				children: e.ruleName
			})
		}), /* @__PURE__ */ W.jsx("p", {
			className: "cc-proposal-card__meta",
			children: e.errorMessage || "Could not verify this rule against the current board columns."
		})]
	});
	let o = async (n) => {
		a({ status: "applying" });
		try {
			let r = await fetch(`/api/v1/boards/${encodeURIComponent(e.boardId)}/apply-proposal`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					proposalId: e.proposalId,
					expectedRevision: e.expectedRevision,
					activate: n
				})
			}), i = await r.json();
			if (r.status === 409) {
				a({
					status: "conflict",
					message: i.error || "The board changed after this preview was generated."
				});
				return;
			}
			if (!r.ok || !i.ok) {
				a({
					status: "error",
					message: i.error || "Could not apply this rule proposal."
				});
				return;
			}
			let o = !!i.recipe;
			a({
				status: "applied",
				resultId: i.resultId,
				message: o ? `Applied & activated on board (revision v${i.revision ?? e.expectedRevision + 1}).` : `Applied to board preview & exports ready (revision v${i.revision ?? e.expectedRevision + 1}).`
			}), t(i);
		} catch {
			a({
				status: "error",
				message: "Network error applying proposal."
			});
		}
	};
	return /* @__PURE__ */ W.jsxs("div", {
		className: "cc-proposal-card",
		"data-proposal-id": e.proposalId,
		children: [
			/* @__PURE__ */ W.jsxs("div", {
				className: "cc-proposal-card__hdr",
				children: [/* @__PURE__ */ W.jsx("h4", {
					className: "cc-proposal-card__title",
					children: e.ruleName
				}), /* @__PURE__ */ W.jsxs("span", {
					style: {
						fontSize: "0.75rem",
						fontWeight: 700,
						color: "#0d7a4e"
					},
					children: [
						e.itemsChanged,
						"/",
						e.itemsEvaluated,
						" items · ",
						e.totalCellMutations,
						" cell updates"
					]
				})]
			}),
			/* @__PURE__ */ W.jsx("p", {
				className: "cc-proposal-card__meta",
				children: e.plainSummary
			}),
			e.previewDiffs.length > 0 && /* @__PURE__ */ W.jsxs("table", {
				className: "cc-proposal-table",
				children: [/* @__PURE__ */ W.jsx("thead", { children: /* @__PURE__ */ W.jsxs("tr", { children: [
					/* @__PURE__ */ W.jsx("th", { children: "Item" }),
					/* @__PURE__ */ W.jsx("th", { children: "Column" }),
					/* @__PURE__ */ W.jsx("th", { children: "Before" }),
					/* @__PURE__ */ W.jsx("th", { children: "After" })
				] }) }), /* @__PURE__ */ W.jsx("tbody", { children: e.previewDiffs.map((e, t) => /* @__PURE__ */ W.jsxs("tr", { children: [
					/* @__PURE__ */ W.jsx("td", { children: e.itemName }),
					/* @__PURE__ */ W.jsx("td", { children: e.columnTitle }),
					/* @__PURE__ */ W.jsx("td", {
						style: { color: "#64748b" },
						children: e.before
					}),
					/* @__PURE__ */ W.jsx("td", {
						style: {
							color: "#0d7a4e",
							fontWeight: 700
						},
						children: e.after
					})
				] }, t)) })]
			}),
			e.edgeCaseWarnings.length > 0 && /* @__PURE__ */ W.jsxs("p", {
				className: "cc-proposal-card__meta",
				style: { color: "#9a5b00" },
				children: ["Warnings: ", e.edgeCaseWarnings.slice(0, 2).join(" · ")]
			}),
			i.status === "idle" || i.status === "error" ? /* @__PURE__ */ W.jsxs("div", {
				className: "cc-proposal-card__actions",
				children: [
					/* @__PURE__ */ W.jsx("button", {
						type: "button",
						className: "btn btn-primary",
						style: {
							minHeight: "36px",
							padding: "0.35rem 0.75rem",
							fontSize: "0.82rem"
						},
						onClick: () => o(!1),
						children: "Confirm & Apply Preview"
					}),
					/* @__PURE__ */ W.jsx("button", {
						type: "button",
						className: "btn btn-success",
						style: {
							minHeight: "36px",
							padding: "0.35rem 0.75rem",
							fontSize: "0.82rem"
						},
						onClick: () => o(!0),
						children: "Apply & Activate Rule"
					}),
					/* @__PURE__ */ W.jsx("button", {
						type: "button",
						className: "btn btn-secondary",
						style: {
							minHeight: "36px",
							padding: "0.35rem 0.75rem",
							fontSize: "0.82rem"
						},
						onClick: async () => {
							a({
								status: "dismissed",
								message: "Proposal dismissed."
							}), await n(e.proposalId).catch(() => {});
						},
						children: "Dismiss"
					})
				]
			}) : null,
			i.status === "conflict" && /* @__PURE__ */ W.jsx("div", {
				className: "cc-proposal-card__actions",
				children: /* @__PURE__ */ W.jsx("button", {
					type: "button",
					className: "btn btn-secondary",
					style: {
						minHeight: "36px",
						padding: "0.35rem 0.75rem",
						fontSize: "0.82rem"
					},
					onClick: () => r(`Re-run and verify this rule on the latest board revision: ${e.plainSummary}`),
					children: "Refresh & Re-Propose"
				})
			}),
			i.message && /* @__PURE__ */ W.jsx("div", {
				className: `cc-proposal-card__status ${i.status === "applied" ? "cc-proposal-card__status--ok" : i.status === "dismissed" ? "" : "cc-proposal-card__status--err"}`,
				children: i.message
			})
		]
	});
}
function xp({ opts: e }) {
	let [t, n] = _.useState(""), [r, i] = _.useState(null), [a, o] = _.useState(e.boardName), s = _.useRef(null);
	_.useEffect(() => {
		o(e.boardName);
	}, [e.boardName]), _.useEffect(() => {
		let e = (e) => {
			let t = e.detail;
			t?.boardName && o(t.boardName);
		};
		return window.addEventListener("clearcast:board-changed", e), () => window.removeEventListener("clearcast:board-changed", e);
	}, []);
	let c = function(e) {
		var t;
		let n = b(e.agent), { query: r, queryDeps: i, cacheTtl: a, sub: o, path: s, defaultCallTimeout: c, onConnectionError: l, shouldReconnectOnClose: u, transport: d = "cf-websocket", ...f } = e, p = _.useRef(null), m = _.useRef(d);
		m.current = d;
		let h = _.useRef(new fr()), g = _.useMemo(() => d === "capnweb" ? { WebSocket: function(e) {
			return class extends sr {
				constructor(t, n) {
					super(t, n), e(this);
				}
			};
		}((e) => {
			p.current = e;
		}) } : {}, [d]), v = _.useMemo(() => (o ?? []).map((e) => ({
			agent: e.agent,
			name: e.name
		})), [JSON.stringify(o ?? [])]), S = v.length > 0 ? v[v.length - 1].agent : e.agent, re = v.length > 0 ? v[v.length - 1].name : e.name || "default", ie = _.useMemo(() => [{
			agent: e.agent,
			name: e.name || "default"
		}, ...v], [
			e.agent,
			e.name,
			v
		]), C = _.useRef(/* @__PURE__ */ new Map()), ae = _.useRef(null), oe = _.useRef(c ?? 3e4);
		oe.current = c ?? 3e4;
		let se = (e, t) => {
			let n = Error(t);
			for (let [r, i] of C.current) i.sentOn === e && (i.timeoutId && clearTimeout(i.timeoutId), C.current.delete(r), i.reject(n), i.stream?.onError?.(t));
		}, ce = () => {
			let e = ae.current;
			if (!e || e.readyState !== e.OPEN) return;
			for (let t of C.current.values()) t.sentOn === null && (e.send(t.request), t.sentOn = e);
			let t = m.current === "capnweb" ? p.current : null;
			t && h.current.flush(t);
		}, le = (e) => {
			h.current.rejectAll(e);
			let t = Error(e);
			for (let [n, r] of C.current) r.sentOn === null && (r.timeoutId && clearTimeout(r.timeoutId), C.current.delete(n), r.reject(t), r.stream?.onError?.(e));
		}, ue = _.useMemo(() => function(e, t, n, r) {
			return r === void 0 ? JSON.stringify([
				e,
				t || "default",
				...n
			]) : n.length === 0 ? JSON.stringify([
				e,
				t || "default",
				...r
			]) : JSON.stringify([
				e,
				t || "default",
				n.map((e) => [e.agent, e.name]),
				...r
			]);
		}(n, e.name, v, i || []), [
			n,
			e.name,
			v,
			i
		]), de = _.useRef(ue);
		de.current = ue;
		let fe = a ?? 3e5, [pe, me] = _.useState(0), he = r && typeof r == "function", [ge, _e] = _.useState(!1), ye = _.useMemo(() => {
			if (!r || typeof r != "function") return null;
			let t = oi(ue);
			if (t) return t.promise;
			let n = r().catch((t) => {
				throw console.error(`[useAgent] Query failed for agent "${e.agent}":`, t), I(ue), t;
			});
			return function(e, t, n) {
				let r = {
					promise: t,
					expiresAt: Date.now() + n
				};
				return ni.set(e, r), r;
			}(ue, n, fe), n;
		}, [
			ue,
			r,
			e.agent,
			fe,
			pe
		]);
		_.useEffect(() => {
			if (!ye || fe <= 0) return;
			let e = oi(ue);
			if (!e) return;
			let t = e.expiresAt - Date.now(), n = setTimeout(() => {
				I(ue), me(Date.now());
			}, Math.max(0, t));
			return () => clearTimeout(n);
		}, [
			ue,
			ye,
			fe
		]);
		let be;
		if (r) {
			if (typeof r == "function") {
				let e = _.use(ye);
				if (e) {
					for (let [t, n] of Object.entries(e)) n != null && typeof n != "string" && typeof n != "number" && typeof n != "boolean" && console.warn(`[useAgent] Query parameter "${t}" is an object and will be converted to "[object Object]". Query parameters should be string, number, boolean, or null.`);
					be = e;
				}
			} else be = r;
		}
		let xe = _.useRef(0);
		_.useEffect(() => {
			if (!ge || be === void 0) return;
			let e = xe.current - Date.now();
			if (e <= 0) {
				_e(!1);
				return;
			}
			let t = setTimeout(() => _e(!1), e);
			return () => clearTimeout(t);
		}, [ge, be]);
		let [Se, Ce] = _.useState(void 0), [we, w] = _.useState(null), T = _.useRef(null), Te = _.useRef(null), Ee = _.useRef(u);
		Ee.current = u;
		let et = _.useRef(f.maxRetries);
		et.current = f.maxRetries;
		let [tt] = _.useState(() => function(e) {
			let t = !1;
			return {
				shouldReconnectOnClose(n) {
					let r = (e.shouldReconnectOnClose()?.(n) ?? !0) && !(n.code === 1008 || n.code >= 4e3 && n.code <= 4999), i = e.socket();
					if (i?.shouldReconnect === !1) t = !1;
					else if (!r) t = !0;
					else {
						let n = e.maxRetries() ?? 1e400;
						t = (i?.retryCount ?? 0) >= n;
					}
					return r;
				},
				takeFinalClose() {
					let e = t;
					return t = !1, e;
				}
			};
		}({
			socket: () => ae.current,
			shouldReconnectOnClose: () => Ee.current,
			maxRetries: () => et.current
		})), E = tt.shouldReconnectOnClose, [D] = _.useState(ee), [nt, rt] = _.useState(() => ({
			name: re,
			agent: b(S),
			identified: !1,
			destination: null
		})), O = _.useRef({
			name: null,
			agent: null
		}), it = _.useRef(/* @__PURE__ */ new Map()), at = (e) => {
			let t = it.current.get(e);
			return t || (t = ii(), it.current.set(e, t)), t;
		}, k = (e) => {
			it.current.get(e)?.resolved !== !1 && it.current.set(e, ii());
		}, ot = _.useRef(null), st = _.useMemo(() => function(e, t) {
			return function(e, t) {
				return function(e, t, n) {
					if (e.length === 0) return t ?? "";
					let r = e.flatMap((e) => [
						"sub",
						b(e.className),
						encodeURIComponent(e.name)
					]).join("/");
					return t ? `${r}${t.startsWith("/") ? t : `/${t}`}` : r;
				}(e, t, !1);
			}(e.map((e) => ({
				className: e.agent,
				name: e.name
			})), t);
		}(v, s), [v, s]), ct = d === "capnweb" ? {
			...be,
			[ne]: x
		} : be, lt = e.basePath ? {
			path: st || void 0,
			query: ct,
			...f,
			basePath: e.basePath.replace(/^\/+/, "") || ".",
			...te(f, D),
			...g,
			shouldReconnectOnClose: E
		} : {
			party: n,
			prefix: "agents",
			room: e.name || "default",
			path: st || void 0,
			query: ct,
			...f,
			...typeof e.prefix == "string" ? { prefix: (t = e.prefix).replace(/^\/+|\/+$/g, "") || t } : {},
			...te(f, D),
			...g,
			shouldReconnectOnClose: E
		}, ut = !ge && (f.enabled ?? !0), dt = JSON.stringify([
			e.host ?? null,
			e.basePath ?? null,
			n,
			e.name || "default",
			st || null,
			d
		]), A = ri({
			...lt,
			host: lt.host || (typeof window < "u" ? window.location.host : "dummy-domain.com")
		}), ft = _.useRef(A), pt = Te.current === dt ? we : null;
		T.current = pt;
		let j = _.useRef(/* @__PURE__ */ new WeakMap()), mt = (e) => {
			if (!e) return {
				stateSeen: !1,
				pendingIdentity: null
			};
			let t = j.current.get(e);
			return t || (t = {
				stateSeen: !1,
				pendingIdentity: null
			}, j.current.set(e, t)), t;
		}, ht = (t, n, r) => {
			let i = O.current.name, a = O.current.agent, o = ot.current;
			o && (o.name = t, o.agent = n, o.identified = !0);
			let s = r ? ri(r.partySocketOptions) : null;
			if (rt({
				name: t,
				agent: n,
				identified: !0,
				destination: s
			}), s !== null && at(s).resolve(), i !== null && a !== null && (i !== t || a !== n)) {
				if (e.onIdentityChange) e.onIdentityChange(i, t, a, n);
				else {
					let e = a !== n, r = i !== t, o = "";
					o = e && r ? `agent "${a}" → "${n}", instance "${i}" → "${t}"` : e ? `agent "${a}" → "${n}"` : `instance "${i}" → "${t}"`, console.warn(`[agents] Identity changed on reconnect: ${o}. This can happen with server-side routing (e.g., basePath with getAgentByName) where the instance is determined by auth/session. Provide onIdentityChange callback to handle this explicitly, or ignore if this is expected for your routing pattern.`);
				}
			}
			O.current = {
				name: t,
				agent: n
			}, e.onIdentity?.(t, n);
		}, M = (
		// node_modules/partysocket/dist/react.js
		function(e) {
			let { host: t, ...n } = e, r = ti({
				options: {
					host: t || (typeof window < "u" ? window.location.host : "dummy-domain.com"),
					...n
				},
				createSocket: (e) => new ve(e),
				createSocketMemoKey: (e) => JSON.stringify([
					e.query,
					e.id,
					e.host,
					e.room,
					e.party,
					e.path,
					e.protocol,
					e.protocols,
					e.basePath,
					e.prefix,
					...ei(e)
				]),
				createSocketDestinationKey: (e) => JSON.stringify([
					e.host,
					e.room,
					e.party,
					e.path,
					e.protocol,
					e.protocols,
					e.basePath,
					e.prefix
				])
			});
			return Er(r, e), r;
		})({
			...lt,
			enabled: ut,
			onOpen: (t) => {
				let n = t.target;
				n && ai.add(n), Te.current = null, w(null), ce(), e.onOpen?.(t);
			},
			onMessage: (t) => {
				if (typeof t.data == "string") {
					let n;
					try {
						n = JSON.parse(t.data);
					} catch {
						return e.onMessage?.(t);
					}
					if (n.type === "cf_agent_identity") {
						let e = t.target ?? ae.current, r = n.name, i = n.agent, a = mt(e);
						if (n.stateFollows === !0 && !a.stateSeen) {
							a.pendingIdentity = [r, i];
							return;
						}
						ht(r, i, e);
						return;
					}
					if (n.type === "cf_agent_state") {
						Ce(n.state), ot.current && (ot.current.state = n.state);
						let r = t.target ?? ae.current;
						try {
							e.onStateUpdate?.(n.state, "server");
						} finally {
							let e = mt(r);
							e.stateSeen = !0;
							let t = e.pendingIdentity;
							t && (e.pendingIdentity = null, ht(t[0], t[1], r));
						}
						return;
					}
					if (n.type === "cf_agent_state_error") {
						e.onStateUpdateError?.(n.error);
						return;
					}
					if (n.type === "cf_agent_mcp_servers") {
						e.onMcpUpdate?.(n.mcp);
						return;
					}
					if (n.type === "rpc") {
						let e = n, t = C.current.get(e.id);
						if (!t) {
							console.warn(`[useAgent] Discarded an RPC response with no matching pending call (id "${e.id}"). The call likely timed out or was rejected when its connection closed before the response arrived.`);
							return;
						}
						if (!e.success) {
							t.timeoutId && clearTimeout(t.timeoutId), t.reject(Error(e.error)), C.current.delete(e.id), t.stream?.onError?.(e.error);
							return;
						}
						"done" in e ? e.done ? (t.timeoutId && clearTimeout(t.timeoutId), t.resolve(e.result), C.current.delete(e.id), t.stream?.onDone?.(e.result)) : t.stream?.onChunk?.(e.result) : (t.timeoutId && clearTimeout(t.timeoutId), t.resolve(e.result), C.current.delete(e.id));
						return;
					}
				}
				e.onMessage?.(t);
			},
			onClose: (t) => {
				let n = t.target ?? ae.current, r = n === ae.current, i = tt.takeFinalClose();
				n && j.current.delete(n);
				let a = !!n?.shouldReconnect && !i, o = n !== null && ai.delete(n);
				if (n && (se(n, "Connection closed"), r && !a && le("Connection closed")), r && (n && k(ri(n.partySocketOptions)), ot.current && (ot.current.identified = !1), rt((e) => ({
					...e,
					identified: !1
				})), a && (he && (xe.current = o && function(e) {
					let t = e.reason, n = typeof e.code != "number" && typeof t == "object" && t ? t : {
						code: e.code,
						reason: t
					};
					return n.code === 1e3 && n.reason !== "timeout";
				}(t) ? 0 : Date.now() + function(e, t) {
					return Math.min(e, t ?? 1e4);
				}(te(f, D).minReconnectionDelay, f.maxReconnectionDelay), _e(!0)), I(de.current), me(Date.now())), i)) {
					let e = new cr(t);
					Te.current = dt, w(e), l?.(e);
				}
				e.onClose?.(t);
			}
		});
		ae.current = M;
		let gt = ri(M.partySocketOptions) !== A, _t = _.useRef(null), vt = _.useRef(dt), yt = _.useRef(A);
		_.useEffect(() => {
			let e = _t.current;
			_t.current = M;
			let t = vt.current;
			vt.current = dt;
			let n = yt.current;
			yt.current = A, n !== A && (O.current = {
				name: null,
				agent: null
			}), t !== dt && (Te.current = null, w(null), le("Call discarded: the agent address changed before the request could be sent"));
			for (let [e, t] of it.current) e !== A && t.resolved && it.current.delete(e);
			e && e !== M && (se(e, "Connection closed"), k(ri(M.partySocketOptions)), ot.current && (ot.current.identified = !1), rt((e) => e.identified ? {
				...e,
				identified: !1
			} : e));
		}, [
			M,
			dt,
			A
		]);
		let bt = _.useCallback((e, t = [], n) => {
			if (m.current === "capnweb") {
				let r = p.current, i = ae.current;
				return r && i?.readyState === WebSocket.OPEN ? ur(r, e, t, n, oe.current) : i && T.current && i.readyState === i.CLOSED ? Promise.reject(/* @__PURE__ */ Error("Connection closed")) : h.current.enqueue(e, t, n, oe.current);
			}
			return new Promise((r, i) => {
				let a = ae.current;
				if (a && T.current && a.readyState === a.CLOSED) {
					i(/* @__PURE__ */ Error("Connection closed"));
					return;
				}
				let o = crypto.randomUUID(), s, { stream: c, timeout: l } = lr(n), u = l === void 0 ? c ? void 0 : oe.current : l;
				u && (s = setTimeout(() => {
					let t = C.current.get(o);
					C.current.delete(o);
					let n = `RPC call to ${e} timed out after ${u}ms`;
					t?.stream?.onError?.(n), i(Error(n));
				}, u));
				let d = JSON.stringify({
					args: t,
					id: o,
					method: e,
					type: "rpc"
				});
				if (C.current.set(o, {
					reject: i,
					resolve: r,
					stream: c,
					timeoutId: s,
					request: d,
					sentOn: null
				}), a && a.readyState === a.OPEN) {
					a.send(d);
					let e = C.current.get(o);
					e && (e.sentOn = a);
				}
			});
		}, []);
		M.setState = (t) => {
			(ae.current ?? M).send(JSON.stringify({
				state: t,
				type: "cf_agent_state"
			})), ot.current && (ot.current.state = t), Ce(t), e.onStateUpdate?.(t, "client");
		}, M.call = bt;
		let xt = !!e.basePath || (nt.destination ?? ft.current) === A;
		return M.agent = xt ? nt.agent : b(S), M.name = xt ? nt.name : re, M.path = ie, M.identified = xt && nt.identified, M.ready = at(A).promise, M.state = Se, M.connectionError = pt, ot.current = M, M.stub = _.useMemo(() => function(e) {
			return new Proxy({}, { get: (t, n) => {
				if (!(typeof n == "symbol" || y.has(n))) return (...t) => e(n, t);
			} });
		}(bt), [bt]), M[pr] = gt, M.getHttpUrl = () => gt ? "" : (M._url || M._pkurl || "").replace("ws://", "http://").replace("wss://", "https://"), nt.agent !== nt.agent.toLowerCase() && console.warn("Agent name: " + nt.agent + " should probably be in lowercase. Received: " + nt.agent), M;
	}({
		agent: "cast-advisor",
		name: e.advisorInstanceName,
		query: {
			boardId: e.boardId,
			...e.advisorToken ? { token: e.advisorToken } : {}
		}
	}), { messages: l, sendMessage: u, clearHistory: d, status: f, stop: p, error: m } = function(e) {
		let { agent: t, getInitialMessages: n, messages: r, onToolCall: i, onTurnEnd: a, onData: o, experimental_automaticToolResolution: s, tools: c, toolsRequiringConfirmation: l, autoContinueAfterToolResult: u = !0, autoSendAfterAllConfirmationsResolved: d = !0, resume: f = !0, cancelOnClientAbort: p = !1, syncMessagesToServer: m = !0, body: h, prepareSendMessagesRequest: g, throttle: v, experimental_throttle: y, ...b } = e;
		l && mp("useAgentChat.toolsRequiringConfirmation", "The 'toolsRequiringConfirmation' option is deprecated. Use needsApproval on server-side tools instead. Will be removed in the next major version."), s && mp("useAgentChat.experimental_automaticToolResolution", "The 'experimental_automaticToolResolution' option is deprecated. Use the onToolCall callback instead. Will be removed in the next major version."), e.autoSendAfterAllConfirmationsResolved !== void 0 && mp("useAgentChat.autoSendAfterAllConfirmationsResolved", "The 'autoSendAfterAllConfirmationsResolved' option is deprecated. Use sendAutomaticallyWhen from AI SDK instead. Will be removed in the next major version.");
		let ee = _.useMemo(() => l || (c ? Object.entries(c).filter(([e, t]) => !t.execute).map(([e]) => e) : []), [l, c]), te = _.useRef(i);
		te.current = i;
		let ne = _.useRef(a);
		ne.current = a;
		let x = _.useRef(/* @__PURE__ */ new Map()), S = _.useRef(/* @__PURE__ */ new Set()), re = _.useRef([]), ie = _.useRef(o);
		ie.current = o;
		let C = t[pr] === !0, ae = _.useRef(null), oe = ae.current;
		if (!C || oe === null) {
			let e = t.getHttpUrl(), n = e ? new URL(e) : null;
			n?.searchParams.delete("_pk");
			let r = t.partySocketOptions;
			oe = {
				urlString: n?.toString() ?? null,
				addressKey: JSON.stringify([Array.isArray(t.path) ? t.path.map((e) => [e.agent, e.name]) : [[t.agent ?? "", t.name ?? ""]], r ? [
					r.host ?? null,
					r.basePath ?? null,
					r.prefix ?? null,
					r.party ?? null,
					r.path ?? null
				] : null]),
				agent: t.agent,
				name: t.name
			}, C || (ae.current = oe);
		}
		let se = oe.urlString ? new URL(oe.urlString) : null, ce = oe.urlString, le = oe.addressKey, ue = se ? `${se.origin}${se.pathname}|${le}` : null, de = le, fe = _.useRef(null), pe = _.useRef(null), me = _.useRef(null), he = Array.isArray(t.path) && me.current !== null && me.current !== le;
		(fe.current === null || pe.current !== t || he) && (fe.current = ue ?? le), pe.current = t, me.current = le;
		let ge = _.useRef(t);
		ge.current = t;
		let _e = n || async function({ url: t }) {
			if (!t) return [];
			let n = new URL(t);
			n.pathname = n.pathname === "/" ? "/get-messages" : `${n.pathname}/get-messages`;
			let r = await fetch(n.toString(), {
				credentials: e.credentials,
				headers: e.headers
			});
			if (!r.ok) return console.warn(`Failed to fetch initial messages: ${r.status} ${r.statusText}`), [];
			let i = await r.text();
			if (!i.trim()) return [];
			try {
				return JSON.parse(i);
			} catch (e) {
				return console.warn("Failed to parse initial messages JSON:", e), [];
			}
		}, ve = n === null || ae.current === null || !n && !ce ? null : function(e, t) {
			if (_p.has(t)) return _p.get(t);
			let n = _e(e);
			return _p.set(t, n), n;
		}({
			agent: oe.agent,
			name: oe.name,
			url: ce ?? void 0
		}, de), ye = ve ? _.use(ve) : r ?? [];
		_.useEffect(() => {
			if (ve) return _p.set(de, ve), () => {
				_p.get(de) === ve && _p.delete(de);
			};
		}, [de, ve]);
		let be = _.useRef(c);
		be.current = c;
		let xe = _.useRef(g);
		xe.current = g;
		let Se = _.useRef(h);
		Se.current = h;
		let Ce = _.useRef(/* @__PURE__ */ new Set()), we = _.useRef(/* @__PURE__ */ new Set()), w = _.useRef(/* @__PURE__ */ new Set()), T = _.useRef(/* @__PURE__ */ new Set()), Te = _.useRef(/* @__PURE__ */ new Set()), Ee = _.useRef(/* @__PURE__ */ new Set()), [et, tt] = _.useState(null), E = _.useRef(null);
		E.current === null && (E.current = new Ci({
			agent: ge.current,
			activeRequestIds: Ce.current,
			cancelOnClientAbort: p,
			onPendingServerTurnChange: tt,
			onRequestBuffered: (e) => {
				e && w.current.add(e);
			},
			prepareBody: async ({ messages: e, trigger: t, messageId: n }) => {
				ti(null), oi(null);
				let r = {}, i = Se.current;
				if (i && (r = { ...typeof i == "function" ? await i() : i }), be.current) {
					let e = hp(be.current);
					e && (r.clientTools = e);
				}
				if (xe.current) {
					let i = await xe.current({
						id: ge.current._pk,
						messages: e,
						trigger: t,
						messageId: n
					});
					i.body && Object.assign(r, i.body);
				}
				return r;
			}
		})), E.current.setAgent(ge.current), E.current.setCancelOnClientAbort(p);
		let D = E.current, nt = _.useRef(b.onError);
		nt.current = b.onError;
		let rt = _.useRef(null), O = _.useRef(null), it = _.useRef(null), at = _.useRef(null), k = _.useRef(!1), [, ot] = _.useState(0), st = _.useRef(null), [ct, lt] = _.useState(0), ut = _.useRef(!1), dt = _.useRef(/* @__PURE__ */ new WeakSet()), [A, ft] = _.useState(!1), pt = _.useCallback((e) => {
			let t = rt.current;
			t && (rt.current = null, ft(!1), e && nt.current?.(t));
		}, []), j = sp({
			...b,
			onError: (e) => {
				f && e.message === "WebSocket closed mid-stream" ? (rt.current = e, ft(!0)) : nt.current?.(e);
			},
			...function(e) {
				let t = (
				// node_modules/agents/dist/chat/react.js
				function(e) {
					if (e.throttle !== !1) return e.throttle ?? e.experimental_throttle ?? 50;
				})(e);
				return t === void 0 ? {} : {
					experimental_throttle: t,
					throttle: t
				};
			}({
				experimental_throttle: y,
				throttle: v
			}),
			onData: o,
			messages: ye,
			transport: D,
			id: fe.current,
			resume: !1
		}), { messages: mt, setMessages: ht, addToolResult: M, addToolApprovalResponse: gt, sendMessage: _t, resumeStream: vt, status: yt, stop: bt, clearError: xt } = j, St = _.useRef(mt);
		St.current = mt;
		let Ct = _.useRef(null), wt = Ct.current, Tt = wt && wt.chatId === fe.current && wt.replaced.has(mt) ? wt.messages : mt, N = _.useCallback((e) => {
			ht((t) => {
				let n = typeof e == "function" ? e(t) : e, r = fe.current, i = Ct.current, a = i && i.chatId === r ? i.replaced : /* @__PURE__ */ new WeakSet();
				return a.add(t), a.add(St.current), a.delete(n), Ct.current = {
					chatId: r,
					messages: n,
					replaced: a
				}, n;
			});
		}, [ht]), P = _.useRef(yt);
		P.current = yt;
		let Et = _.useRef(0), en = _.useRef(null), tn = _.useRef(!1), nn = _.useRef(null), rn = _.useCallback(() => {
			Et.current++, en.current = null;
		}, []), an = _.useCallback((...e) => {
			let t = en.current;
			if (t) return t.promise;
			let n = {
				generation: Et.current,
				promise: Promise.resolve()
			};
			en.current = n;
			let r = rt.current;
			return n.promise = vt(...e).finally(() => {
				r && rt.current === r && pt(!0), en.current === n && Et.current === n.generation && (en.current = null, nn.current?.());
			}), n.promise;
		}, [vt, pt]), on = _.useRef(an);
		on.current = an;
		let sn = _.useRef(!1), cn = _.useRef(!1), ln = _.useRef(null), un = _.useRef(null), dn = _.useRef(0), [fn, pn] = _.useState(!1), mn = _.useCallback(() => {
			dn.current++, cn.current = !1, sn.current = !1, ln.current = null, un.current &&= (clearTimeout(un.current), null), pn(!1);
		}, []), hn = _.useCallback(() => {
			if (!cn.current || P.current !== "ready" || un.current) return;
			let e = setTimeout(() => {
				(async () => {
					for (; en.current;) await en.current.promise.catch(() => {});
					if (un.current === e && (un.current = null), !cn.current || P.current !== "ready") return;
					cn.current = !1;
					let t = dn.current;
					D.expectToolContinuation(), await an().catch((e) => {
						console.error("[useAgentChat] Tool continuation resume failed:", e);
					}).finally(() => {
						dn.current === t && (sn.current = !1, pn(!1));
					});
				})();
			}, 0);
			un.current = e;
		}, [D, an]), gn = _.useCallback(() => {
			u && !sn.current && (++dn.current, sn.current = !0, cn.current = !0, pn(!0), hn());
		}, [u, hn]);
		_.useEffect(() => {
			yt === "error" && cn.current ? mn() : hn();
		}, [
			mn,
			hn,
			yt
		]);
		let _n = _.useCallback(async () => {
			try {
				rt.current !== null && (O.current = null, xt(), pt(!1)), D.cancelActiveServerTurn(), await bt();
			} finally {
				D.abortActiveToolContinuation();
			}
		}, [
			bt,
			xt,
			D,
			pt
		]), vn = _.useRef(/* @__PURE__ */ new Set()), yn = _.useRef(!1), [bn, xn] = _.useState(0), [Sn, Cn] = _.useState(/* @__PURE__ */ new Map()), wn = _.useRef(Sn);
		wn.current = Sn;
		let Tn = _.useRef(ye);
		Tn.current = ye;
		let En = _.useRef(null), er = _.useCallback(() => {
			En.current = de;
		}, [de]);
		_.useEffect(() => {
			ve && En.current !== de && (er(), N((e) => function(e, t) {
				if (t.length === 0) return e;
				let n = new Set(t.map((e) => e.id)), r = e.filter((e) => !n.has(e.id));
				return r.length === 0 ? t : [...r, ...t];
			}(Tn.current, e)));
		}, [
			de,
			ve,
			er,
			N
		]);
		let tr = _.useRef(/* @__PURE__ */ new Map()), [nr, rr] = _.useState({
			chatId: null,
			messages: []
		}), ir = nr.chatId === fe.current ? nr.messages : yp, ar = _.useRef(ir);
		ar.current = ir;
		let or = _.useCallback((e) => {
			rr({
				chatId: fe.current,
				messages: e
			});
		}, []), sr = _.useRef(null), cr = _.useCallback((e, t) => {
			let n = sr.current;
			if (!n) return [...e];
			let r = e.findIndex((e) => e.id === n.assistantId);
			if (r >= 0 && e.slice(r + 1).some((e) => e.role === "assistant")) return sr.current = null, [...e];
			let i = t.find((e) => e.id === n.assistantId) ?? e.find((e) => e.id === n.assistantId);
			return i ? [...e.filter((e) => e.id !== n.assistantId), i] : [...e];
		}, []), lr = _.useCallback(() => {
			P.current === "streaming" && N((e) => {
				let t = function(e) {
					for (let t = e.length - 1; t >= 0; t--) {
						let n = e[t];
						if (n.role === "assistant") return {
							index: t,
							message: n
						};
					}
					return null;
				}(e);
				return t ? (sr.current?.assistantId !== t.message.id && (sr.current = {
					assistantId: t.message.id,
					anchorMessageId: e[t.index - 1]?.id ?? null
				}), function(e, t) {
					let n = e.findIndex((e) => e.id === t);
					if (n < 0 || n === e.length - 1) return e;
					let r = [...e], [i] = r.splice(n, 1);
					return i ? (r.push(i), r) : e;
				}(e, t.message.id)) : e;
			});
		}, [N]), ur = _.useCallback((e) => {
			let t = sr.current;
			!t || e !== void 0 && t.assistantId !== e || (sr.current = null, N((e) => {
				let n = e.findIndex((e) => e.id === t.assistantId);
				if (n < 0) return e;
				let r = [...e], [i] = r.splice(n, 1);
				if (!i) return e;
				if (t.anchorMessageId === null) r.unshift(i);
				else {
					let e = r.findIndex((e) => e.id === t.anchorMessageId);
					r.splice(e >= 0 ? e + 1 : n, 0, i);
				}
				return r;
			}));
		}, [N]), dr = _.useCallback((e) => {
			N((t) => {
				let n = t[t.length - 1];
				if (!n || n.role !== "assistant" || n.id !== e) return t;
				Te.current.add(e);
				let r = [...t];
				return r[r.length - 1] = {
					...n,
					parts: []
				}, r;
			});
		}, [N]), fr = _.useCallback((e) => {
			let t = e.parts, n = t.filter((e, n) => e.type !== "text" || !("text" in e) || !e.text || !t.some((t, r) => r <= n || t.type !== "text" || !("text" in t) || !t.text ? !1 : t.text.startsWith(e.text)));
			return n.length === t.length ? e : {
				...e,
				parts: n
			};
		}, []);
		_.useEffect(() => {
			if (Te.current.size === 0) return;
			let e = new Set(Tt.filter((e) => Te.current.has(e.id) && e.role === "assistant" && fr(e) !== e).map((e) => e.id));
			e.size !== 0 && N((t) => {
				let n = !1, r = t.map((t) => {
					if (!e.has(t.id)) return t;
					let r = fr(t);
					return r !== t && (n = !0), r;
				});
				return n ? r : t;
			});
		}, [
			Tt,
			fr,
			N
		]);
		let mr = _.useCallback(() => {
			er(), N([]), or([]), Cn(/* @__PURE__ */ new Map()), xr(/* @__PURE__ */ new Set()), mn(), vn.current.clear(), tr.current.clear(), T.current.clear(), Ee.current.clear(), Te.current.clear(), sr.current = null, w.current.clear(), D.appliedChunks.clear(), x.current.clear(), re.current = [], O.current = null, xt();
		}, [
			xt,
			er,
			N,
			or,
			mn,
			D
		]), hr = _.useRef(!1);
		_.useEffect(() => {
			hr.current && (Tt.length > 0 ? N([]) : (yt === "ready" || yt === "error") && (hr.current = !1));
		}, [
			Tt,
			yt,
			N
		]);
		let gr = _.useCallback(async (e, t) => {
			hr.current = !1;
			let n = { chatId: fe.current };
			it.current = n, ot((e) => e + 1);
			let r = _t(e, t).finally(() => {
				it.current === n && (it.current = null), ot((e) => e + 1);
			});
			return e !== void 0 && !(typeof e == "object" && e && "messageId" in e && e.messageId != null) && lr(), r;
		}, [_t, lr]), _r = Tt[Tt.length - 1], vr = (() => {
			if (!_r || _r.role !== "assistant") return {
				messageId: void 0,
				toolCallIds: /* @__PURE__ */ new Set()
			};
			let e = /* @__PURE__ */ new Set();
			for (let t of _r.parts ?? []) cf(t) && t.state === "input-available" && ee.includes(uf(t)) && e.add(t.toolCallId);
			return {
				messageId: _r.id,
				toolCallIds: e
			};
		})(), F = _.useRef(/* @__PURE__ */ new Set()), yr = _.useRef(vr);
		yr.current = vr;
		let [br, xr] = _.useState(() => /* @__PURE__ */ new Set()), Sr = _.useCallback((e) => {
			xr((t) => {
				if (!t.has(e)) return t;
				let n = new Set(t);
				return n.delete(e), n;
			});
		}, []);
		_.useEffect(() => {
			if (!s || yn.current) return;
			let e = Tt[Tt.length - 1];
			if (!e || e.role !== "assistant") return;
			let t = e.parts.filter((e) => cf(e) && e.state === "input-available" && !vn.current.has(e.toolCallId));
			if (t.length > 0) {
				let e = be.current, n = t.filter((t) => cf(t) && !ee.includes(uf(t)) && e?.[uf(t)]?.execute);
				n.length > 0 && (yn.current = !0, (async () => {
					try {
						let t = [];
						for (let r of n) if (cf(r)) {
							let n = null, i = uf(r), a = e?.[i];
							if (a?.execute && r.input !== void 0) try {
								n = await a.execute(r.input);
							} catch (e) {
								n = `Error executing tool: ${e instanceof Error ? e.message : String(e)}`;
							}
							vn.current.add(r.toolCallId), t.push({
								toolCallId: r.toolCallId,
								toolName: i,
								output: n
							});
						}
						if (t.length > 0) {
							let n = hp(e);
							for (let e of t) ge.current.send(JSON.stringify({
								type: "cf_agent_tool_result",
								toolCallId: e.toolCallId,
								toolName: e.toolName,
								output: e.output,
								autoContinue: u,
								clientTools: n
							}));
							await Promise.all(t.map((e) => M({
								tool: e.toolName,
								toolCallId: e.toolCallId,
								output: e.output
							}))), Cn((e) => {
								let n = new Map(e);
								for (let e of t) n.set(e.toolCallId, e.output);
								return n;
							}), gn();
						}
					} finally {
						yn.current = !1, xn((e) => e + 1);
					}
				})());
			}
		}, [
			Tt,
			s,
			M,
			ee,
			u,
			gn,
			bn
		]);
		let Cr = _.useCallback((e, t, n, r, i) => {
			let a = r !== "output-error" && u;
			ge.current.send(JSON.stringify({
				type: "cf_agent_tool_result",
				toolCallId: e,
				toolName: t,
				output: n,
				...r ? { state: r } : {},
				...i === void 0 ? {} : { errorText: i },
				autoContinue: a,
				clientTools: be.current ? hp(be.current) : void 0
			})), r !== "output-error" && Cn((t) => new Map(t).set(e, n)), a && gn();
		}, [u, gn]), wr = _.useCallback((e, t, n, r = !1) => {
			let i = u && !r;
			ge.current.send(JSON.stringify({
				type: "cf_agent_tool_approval",
				toolCallId: e,
				approved: t,
				...n !== void 0 && { approvalId: n },
				autoContinue: i
			})), i && gn();
		}, [u, gn]), [Tr, Er] = _.useState(!1), [ei, ti] = _.useState(null), ni = _.useRef(ei);
		ni.current = ei;
		let [ri, ii] = _.useState(null), ai = _.useRef(null), oi = _.useCallback((e) => {
			ai.current = e, ii(e);
		}, []);
		_.useEffect(() => {
			if (yt === "submitted" || yt === "streaming") return;
			let e = re.current;
			if (e.length !== 0) {
				re.current = [];
				for (let t of e) ne.current?.(t);
			}
		}, [yt]), _.useEffect(() => {
			let e = te.current;
			if (!e || yt === "streaming" || yt === "submitted" || Tr || ei !== null || ri !== null) return;
			let t = Tt[Tt.length - 1];
			if (!t || t.role !== "assistant") return;
			let n = t.parts.filter((e) => cf(e) && (e.state === "input-available" || e.state === "approval-responded" && e.approval.approved === !0 && F.current.has(e.toolCallId)) && !vn.current.has(e.toolCallId));
			for (let t of n) if (cf(t)) {
				let n = t.toolCallId, r = uf(t);
				vn.current.add(n), xr((e) => {
					if (e.has(n)) return e;
					let t = new Set(e);
					return t.add(n), t;
				});
				let i = (e) => {
					Cr(e.toolCallId, r, e.output, e.state, e.errorText), M({
						tool: r,
						toolCallId: e.toolCallId,
						output: e.state === "output-error" ? e.errorText ?? "Tool execution denied by user" : e.output
					});
				}, a;
				try {
					a = e({
						toolCall: {
							toolCallId: n,
							toolName: r,
							input: t.input
						},
						addToolOutput: i
					});
				} catch (e) {
					throw Sr(n), e;
				}
				Promise.resolve(a).finally(() => {
					Sr(n);
				});
			}
		}, [
			Tt,
			yt,
			Tr,
			ei,
			ri,
			Cr,
			M,
			Sr
		]);
		let I = _.useRef({ status: "idle" }), [si, ci] = _.useState(!1);
		_.useEffect(() => {
			let e = tr.current, n = x.current, r = S.current, i = !1, a = null, o = !1;
			function s(e) {
				if (e.error && !e.done) {
					if (n.set(e.id, e.body), n.size > gp) {
						let e = n.keys().next().value;
						e !== void 0 && n.delete(e);
					}
					return;
				}
				if (!e.done) return;
				let t = n.get(e.id);
				n.delete(e.id);
				let i = e.error ? "error" : e.outcome ?? (t === void 0 ? "completed" : "error");
				if (i === "recovering" || r.has(e.id)) return;
				if (r.add(e.id), r.size > gp) {
					let e = r.values().next().value;
					e !== void 0 && r.delete(e);
				}
				let a = e.error ? e.body : t, o = {
					requestId: e.id,
					...e.messageIds ? { messageIds: e.messageIds } : {},
					outcome: i,
					...i === "error" && a ? { error: a } : {},
					replay: e.replay === !0
				};
				Ce.current.has(e.id) && (P.current === "submitted" || P.current === "streaming") ? re.current.push(o) : ne.current?.(o);
			}
			function c(t) {
				if (typeof t.data != "string") return;
				let n;
				try {
					n = JSON.parse(t.data);
				} catch {
					return;
				}
				switch (n.type) {
					case "cf_agent_chat_clear":
						I.current = fp(I.current, { type: "clear" }).state, Er(!1), ti(null), oi(null), ci(!1), mr();
						break;
					case "cf_agent_chat_recovering":
						ci(!!n.recovering), o = !!n.recovering, n.recovering || oi(null);
						break;
					case "cf_agent_chat_messages": {
						for (let e of n.messages) dt.current.add(e);
						let e = n.connect ? new Set(w.current) : /* @__PURE__ */ new Set();
						w.current.clear();
						let { stored: t, queued: r } = cp(n.messages, n.queuedMessageIds);
						or(r);
						let i = new Set(r.map((e) => e.id));
						N((n) => {
							let r = cr(t, n), a = I.current;
							if (a.status === "observing" && a.accumulator.parts.length > 0) {
								let e = r.findIndex((e) => e.id === a.accumulator.messageId), t = e >= 0 ? r[e].parts.length : 0;
								a.accumulator.parts.length >= t && !dp(a.accumulator, r) && (r = a.accumulator.mergeInto(r));
							}
							if (r = vp(r, n, e), ut.current && T.current.size > 0 && n.some((e) => e.role === "assistant" && !r.includes(e))) for (let e of T.current) D.appliedChunks.forget(e);
							return i.size === 0 ? r : r.filter((e) => !i.has(e.id));
						});
						break;
					}
					case "cf_agent_message_updated":
						N((e) => {
							let t = n.message, r = e.findIndex((e) => e.id === t.id);
							if (r < 0) {
								let n = new Set(t.parts.filter((e) => "toolCallId" in e && e.toolCallId).map((e) => e.toolCallId));
								n.size > 0 && (r = e.findIndex((e) => e.parts.some((e) => "toolCallId" in e && n.has(e.toolCallId))));
							}
							if (r >= 0) {
								let n = [...e], i = {
									...t,
									id: e[r].id
								};
								return dt.current.add(i), n[r] = i, n;
							}
							return e;
						});
						break;
					case "cf_agent_stream_resume_none": {
						let e = D.handleStreamResumeNone(n), t = a !== null && n.probeId === a;
						if (t && (a = null), (e || t) && n.reason === li.IDLE && typeof n.probeId == "string") {
							let e = fp(I.current, { type: "clear" });
							I.current = e.state, Er(e.isStreaming), ti(null), pt(!0), o || oi(null), ln.current !== null && mn();
						}
						break;
					}
					case "cf_agent_stream_pending":
						D.handleStreamPending(n);
						break;
					case "cf_agent_stream_resuming": {
						ti((e) => e === n.id ? e : null), n.probeId !== void 0 && n.probeId === a && (a = null);
						let e = sn.current && !D.isAwaitingResume();
						if (!f && !D.isAwaitingResume() && !e) {
							n.probeId === void 0 && ti(n.id), ai.current !== null && ai.current !== n.id && oi(null);
							return;
						}
						sn.current || T.current.add(n.id);
						let t = I.current;
						if (t.status === "observing" && t.streamId === n.id && t.accumulator.isFragment) {
							let e = t.accumulator.messageId;
							N((t) => t.some((t) => t.id === e) ? t.filter((t) => t.id !== e) : t);
							let n = fp(t, { type: "clear" });
							I.current = n.state, Er(n.isStreaming);
						}
						if (D.handleStreamResuming(n)) {
							pt(!1);
							return;
						}
						if (Ce.current.has(n.id) || Ee.current.has(n.id)) return;
						e && (cn.current = !1, ln.current = n.id, un.current &&= (clearTimeout(un.current), null)), I.current = fp(I.current, {
							type: "resume-fallback",
							streamId: n.id,
							messageId: fi()
						}).state, D.observeServerTurn(n.id), Er(!0), ai.current !== null && ai.current !== n.id && oi(null), ci(!1), Ee.current.add(n.id), ge.current.send(JSON.stringify({
							type: "cf_agent_stream_resume_ack",
							id: n.id
						}));
						break;
					}
					case "cf_agent_use_chat_response": {
						if (we.current.has(n.id)) {
							(n.done || n.error) && we.current.delete(n.id);
							return;
						}
						if ((n.done || n.error) && ti((e) => e === n.id ? null : e), n.done && n.outcome === "recovering" ? oi(n.id) : ai.current !== null && ai.current !== n.id && !n.replay && n.outcome !== "skipped" && oi(null), s(n), (n.done || n.error) && st.current?.requestId === n.id) {
							let e = st.current;
							N((t) => (e.atEnd = t.find((t) => t.id === e.messageId), e.ended = !0, t)), lt((e) => e + 1);
						}
						if (!n.continuation && st.current && n.body?.includes("\"start\"")) try {
							JSON.parse(n.body).type === "start" && (st.current = null, lt((e) => e + 1));
						} catch {}
						if (n.continuation && typeof n.messageId == "string" && n.body?.includes("\"start\"")) {
							let e = n.messageId, t = !1;
							try {
								t = JSON.parse(n.body).type === "start";
							} catch {}
							t && (N((t) => {
								let r = t.find((t) => t.id === e);
								return st.current = r ? {
									messageId: e,
									parts: r.parts,
									requestId: n.id,
									replaced: !1,
									ended: !1,
									atEnd: void 0
								} : null, t;
							}), lt((e) => e + 1));
						}
						if (Ce.current.has(n.id)) {
							if (n.body?.trim()) try {
								let t = JSON.parse(n.body);
								if (t.type === "start" && typeof t.messageId == "string") {
									let r = t.messageId;
									e.set(n.id, r), n.continuation || sr.current?.assistantId !== r && N((e) => {
										let t = e.findIndex((e) => e.id === r);
										return sr.current = {
											assistantId: r,
											anchorMessageId: t >= 0 ? e[t - 1]?.id ?? null : e[e.length - 1]?.id ?? null
										}, e;
									}), n.replay && !n.continuation && !sn.current && ln.current !== n.id && (T.current.delete(n.id), dr(r));
								}
							} catch {}
							if ((n.done || n.error || n.replayComplete) && T.current.delete(n.id), n.done || n.error) {
								I.current.status === "observing" && I.current.streamId === n.id && (I.current = { status: "idle" }, Er(!1)), n.outcome !== "recovering" && D.handleServerTurnCompleted(n.id);
								let t = e.get(n.id) ?? (n.continuation ? n.messageId : void 0);
								ur(e.get(n.id)), t !== void 0 && N((e) => ui(e, t)), e.delete(n.id), Ce.current.delete(n.id), Ee.current.delete(n.id), ln.current === n.id && mn();
							}
							return;
						}
						let t;
						if (n.replay && !n.done && I.current.status !== "observing" && !T.current.has(n.id)) return;
						if (n.done && !n.error && (I.current.status !== "observing" || I.current.streamId !== n.id) && !T.current.has(n.id) && ln.current !== n.id) {
							D.appliedChunks.forget(n.id), D.handleServerTurnCompleted(n.id), Ee.current.delete(n.id);
							break;
						}
						if (n.error) {
							if (T.current.delete(n.id), D.appliedChunks.forget(n.id), D.handleServerTurnCompleted(n.id), Ee.current.delete(n.id), ci(!1), I.current.status === "idle" || I.current.streamId === n.id) {
								let e = fp(I.current, { type: "clear" });
								I.current = e.state, Er(e.isStreaming);
							}
							ln.current === n.id && mn();
							break;
						}
						let r = D.appliedChunks.isAppliedReplay(n.id, n);
						if (n.body?.trim()) try {
							t = JSON.parse(n.body), n.replay && !n.continuation && !sn.current && ln.current !== n.id && typeof t.messageId == "string" && t.type === "start" && (T.current.delete(n.id), dr(t.messageId)), typeof t.type == "string" && t.type.startsWith("data-") && !r && ie.current && ie.current(t);
						} catch (e) {
							console.warn("[useAgentChat] Failed to parse stream chunk:", e instanceof Error ? e.message : e, "body:", n.body?.slice(0, 100));
						}
						(n.done || n.replayComplete) && T.current.delete(n.id), n.done && (D.handleServerTurnCompleted(n.id), Ee.current.delete(n.id), n.outcome !== "recovering" && ci(!1));
						let i = n.done && ln.current === n.id, a = r && t?.type !== "start";
						n.done ? D.appliedChunks.forget(n.id) : a || D.appliedChunks.record(n.id, n.seq);
						let o = fp(I.current, {
							type: "response",
							streamId: n.id,
							messageId: fi(),
							chunkData: a ? void 0 : t,
							done: n.done,
							error: n.error,
							replay: n.replay,
							replayComplete: n.replayComplete,
							continuation: n.continuation,
							continuationMessageId: n.continuation ? n.messageId : void 0
						});
						I.current = o.state, o.isStreaming && D.observeServerTurn(n.id), o.messagesUpdate && N(o.messagesUpdate), Er(o.isStreaming), i && mn();
					}
				}
			}
			let l = Ee.current, u = !1, d = !1, p = !1, m = () => {
				I.current.status === "observing" && ti(I.current.streamId);
				let e = fp(I.current, { type: "clear" });
				I.current = e.state, Er(e.isStreaming), ln.current !== null && mn();
			}, h = () => {
				if (p || !u || !tn.current) return;
				if (!f) {
					tn.current = !1, i && (i = !1, a = fi(), ge.current.send(JSON.stringify({
						type: "cf_agent_stream_resume_request",
						probeId: a,
						...D.resumeRequestIds()
					})));
					return;
				}
				if (D.retryPendingResume()) {
					tn.current = !1;
					return;
				}
				let e = ln.current !== null;
				P.current !== "ready" && P.current !== "error" || sn.current && !e || en.current !== null || (tn.current = !1, on.current().catch(() => {}));
			};
			function g() {
				u = !1, d = !0, o = !1, l.clear(), sr.current = null;
				let e = D.activeServerTurnId;
				e !== null && ti(e), f || (i ||= e !== null || I.current.status === "observing" || ni.current !== null || ai.current !== null, m());
			}
			function _() {
				u = !0, d && (d = !1, tn.current = !0, h());
			}
			return nn.current = h, t.addEventListener("message", c), t.addEventListener("close", g), t.addEventListener("open", _), () => {
				p = !0, nn.current === h && (nn.current = null), tn.current = !1, t.removeEventListener("message", c), t.removeEventListener("close", g), t.removeEventListener("open", _), l.clear(), I.current = { status: "idle" }, Er(!1), ti(null), ci(!1), sr.current = null, e.clear(), D.resetResumeState(), rn();
			};
		}, [
			t,
			N,
			f,
			D,
			cr,
			mn,
			dr,
			ur,
			mr,
			rn,
			oi,
			or,
			pt
		]), _.useEffect(() => {
			f && an().catch(() => {});
		}, [f, an]), _.useEffect(() => {
			nn.current?.();
		}, [fn, yt]);
		let di = async (e) => {
			let { toolCallId: t } = e, n = "tool" in e ? e.tool : "", r = "output" in e ? e.output : void 0;
			if (ge.current.send(JSON.stringify({
				type: "cf_agent_tool_result",
				toolCallId: t,
				toolName: n,
				output: r,
				autoContinue: u,
				clientTools: be.current ? hp(be.current) : void 0
			})), Cn((e) => new Map(e).set(t, r)), M(e), u && gn(), !u) {
				if (!d) {
					_t();
					return;
				}
				let e = yr.current?.toolCallIds;
				if (!e) {
					_t();
					return;
				}
				let n = e.size === 1 && e.has(t);
				e.has(t) && e.delete(t), (n || e.size === 0) && _t();
			}
		}, pi = (e) => {
			let { id: t, approved: n } = e, r, i;
			if (N((e) => {
				for (let n of e) for (let a of n.parts) if ("toolCallId" in a && "approval" in a && a.approval?.id === t) return r = a.toolCallId, i = cf(a) ? uf(a) : void 0, e;
				return e;
			}), r) {
				let e = n && i !== void 0 && c !== void 0 && Object.hasOwn(c, i);
				e && F.current.add(r), wr(r, n, t, e);
			} else console.warn(`[useAgentChat] addToolApprovalResponse: Could not find toolCallId for approval ID "${t}". Server will not be notified, which may cause duplicate messages.`);
			gt(e);
		}, mi = _.useMemo(() => {
			let e = st.current;
			return e ? Tt.map((t) => t.id !== e.messageId || dt.current.has(t) || (!e.ended && !function(e, t) {
				return e.length < t.length ? !1 : t.every((t, n) => {
					let r = e[n];
					return t.type === r.type && t.toolCallId === r.toolCallId && t.text === r.text;
				});
			}(t.parts, e.parts) && (e.replaced = !0, ut.current = !0), !e.replaced) || e.ended && t !== e.atEnd ? t : {
				...t,
				parts: [...e.parts, ...t.parts]
			}) : Tt;
		}, [Tt, ct]);
		_.useEffect(() => {
			let e = st.current;
			if (!e?.ended) return;
			let t = Tt.find((t) => t.id === e.messageId);
			(!t || t !== e.atEnd || dt.current.has(t)) && (st.current = null, lt((e) => e + 1));
		}, [Tt, ct]);
		let hi = _.useMemo(() => Sn.size === 0 ? mi : mi.map((e) => ({
			...e,
			parts: e.parts.map((e) => !("toolCallId" in e) || !("state" in e) || e.state !== "input-available" || !Sn.has(e.toolCallId) ? e : {
				...e,
				state: "output-available",
				output: Sn.get(e.toolCallId)
			})
		})), [mi, Sn]), gi = _.useMemo(() => lp(hi, ir), [hi, ir]);
		_.useEffect(() => {
			let e = /* @__PURE__ */ new Set();
			for (let t of Tt) for (let n of t.parts) "toolCallId" in n && n.toolCallId && e.add(n.toolCallId);
			let t = (t) => !e.has(t);
			[...wn.current.keys()].some(t) && Cn((e) => {
				let n = /* @__PURE__ */ new Map();
				for (let [r, i] of e) t(r) || n.set(r, i);
				return n.size === e.size ? e : n;
			});
			for (let t of vn.current) e.has(t) || vn.current.delete(t);
		}, [Tt]);
		let _i = _.useCallback((e) => {
			let t = e.toolName ?? "";
			Cr(e.toolCallId, t, e.output, e.state, e.errorText), M({
				tool: t,
				toolCallId: e.toolCallId,
				output: e.state === "output-error" ? e.errorText ?? "Tool execution denied by user" : e.output
			});
		}, [Cr, M]), vi = hi[hi.length - 1], yi = (() => {
			if (br.size === 0 && !c || !vi || vi.role !== "assistant") return !1;
			for (let e of vi.parts) {
				if (!cf(e)) continue;
				if (e.state === "approval-responded" && e.approval.approved === !0 && F.current.has(e.toolCallId)) {
					if (br.has(e.toolCallId)) return !0;
					continue;
				}
				if (e.state !== "input-available") continue;
				let t = uf(e);
				if (!ee.includes(t) && (br.has(e.toolCallId) || c?.[t]?.execute)) return !0;
			}
			return !1;
		})(), bi = Tr || et !== null || yi, xi = yt === "streaming" || bi, Si = f && j.status === "error" && j.error?.message === "WebSocket closed mid-stream" && A && ei !== null && !t.connectionError, wi = !!t.connectionError;
		_.useEffect(() => {
			wi && pt(!0);
		}, [wi, pt]);
		let Ti = fe.current;
		at.current === Ti ? j.status !== "error" && (k.current = !1) : (at.current = Ti, O.current = null, it.current = null, k.current = j.status === "error"), k.current || (j.status === "error" ? O.current = {
			chatId: Ti,
			error: j.error ?? /* @__PURE__ */ Error("Chat error")
		} : j.status !== "ready" && (O.current = null));
		let Ei = j.status === "ready" ? O.current?.error ?? null : null;
		j.status !== "ready" && j.status !== "submitted" && (it.current = null);
		let ea = j.status === "ready" && it.current !== null, ta = j.clearError, na = _.useCallback(() => {
			O.current = null, ta(), ot((e) => e + 1);
		}, [ta]);
		return {
			...j,
			...Ei && {
				status: "error",
				error: Ei
			},
			...ea && {
				status: "submitted",
				error: void 0
			},
			...Si && {
				status: "submitted",
				error: void 0
			},
			clearError: na,
			resumeStream: an,
			messages: gi,
			isServerStreaming: bi,
			isStreaming: xi,
			isRecovering: si,
			isToolContinuation: fn,
			connectionError: t.connectionError ?? null,
			sendMessage: gr,
			stop: _n,
			addToolOutput: _i,
			addToolResult: di,
			addToolApprovalResponse: pi,
			clearHistory: () => {
				if (yt === "streaming" || yt === "submitted") {
					hr.current = !0;
					for (let e of Ce.current) we.current.add(e);
					bt();
				}
				mr(), t.send(JSON.stringify({ type: "cf_agent_chat_clear" }));
			},
			setMessages: (e) => {
				N((n) => {
					let r = ar.current, i = typeof e == "function" ? e(lp(n, r)) : e;
					if (r.length > 0) {
						let e = new Set(i.map((e) => e.id)), t = r.filter((t) => e.has(t.id));
						t.length !== r.length && or(t);
					}
					if (i.length === 0 && er(), m && t.send(JSON.stringify({
						messages: i,
						type: "cf_agent_chat_messages"
					})), r.length === 0) return i;
					let a = new Set(r.map((e) => e.id));
					return i.filter((e) => !a.has(e.id));
				});
			}
		};
	}({ agent: c }), h = f === "submitted" || f === "streaming";
	_.useEffect(() => {
		s.current?.scrollIntoView({
			behavior: "smooth",
			block: "nearest"
		});
	}, [l.length, h]);
	let g = async (e) => {
		let r = (e ?? t).trim();
		if (r && !h) {
			i(null), e || n("");
			try {
				await u({
					role: "user",
					parts: [{
						type: "text",
						text: r
					}]
				});
			} catch (e) {
				i(e instanceof Error ? e.message : "Could not send message. Please retry.");
			}
		}
	}, v = async () => {
		i(null), h && p();
		try {
			await c.call("dismissPendingProposals");
		} catch {
			i("Could not dismiss open proposals on the server. Please retry Clear chat.");
			return;
		}
		d();
	}, S = async (e) => {
		await c.call("dismissProposal", [e]);
	}, re = (e) => {
		window.dispatchEvent(new CustomEvent("clearcast:proposal-applied", { detail: e }));
	};
	return /* @__PURE__ */ W.jsxs("section", {
		className: "cc-advisor",
		"aria-label": "ClearCast Formula & Rollup Advisor",
		children: [
			/* @__PURE__ */ W.jsxs("div", {
				className: "cc-advisor__hdr",
				children: [/* @__PURE__ */ W.jsxs("div", { children: [/* @__PURE__ */ W.jsx("h3", {
					className: "cc-advisor__title",
					children: "Formula & Rollup Advisor"
				}), /* @__PURE__ */ W.jsxs("p", {
					className: "cc-advisor__sub",
					children: [
						"Inspect ",
						a,
						", catch edge cases, and preview verified rules before applying."
					]
				})] }), /* @__PURE__ */ W.jsxs("div", {
					className: "cc-advisor__hdr-actions",
					children: [h && /* @__PURE__ */ W.jsx("button", {
						type: "button",
						className: "cc-advisor__btn-ghost",
						onClick: () => p(),
						children: "Stop"
					}), /* @__PURE__ */ W.jsx("button", {
						type: "button",
						className: "cc-advisor__btn-ghost",
						onClick: v,
						children: "Clear chat"
					})]
				})]
			}),
			/* @__PURE__ */ W.jsxs("div", {
				className: "cc-advisor__messages",
				role: "log",
				"aria-live": "polite",
				children: [
					l.length === 0 ? /* @__PURE__ */ W.jsxs("div", {
						className: "cc-advisor__empty",
						children: [
							/* @__PURE__ */ W.jsx("strong", { children: "Ask about your board or describe a rollup rule." }),
							" Every proposed formula is verified against your columns and previewed before changing any values.",
							/* @__PURE__ */ W.jsx("div", {
								className: "cc-advisor__chips",
								children: [
									"Scan this board for blank numbers, zero budgets, or mixed currencies.",
									"Sum approved subitem costs into Total Burn and flag At Risk above 85% of Budget.",
									"Explain which items change most and check for any division-by-zero edge cases."
								].map((e) => /* @__PURE__ */ W.jsx("button", {
									type: "button",
									className: "cc-advisor__chip",
									onClick: () => g(e),
									children: e
								}, e))
							})
						]
					}) : l.map((e) => /* @__PURE__ */ W.jsx("div", {
						className: `cc-msg cc-msg--${e.role}`,
						children: e.parts.map((e, t) => {
							if (e.type === "text" && e.text.trim().length > 0) return /* @__PURE__ */ W.jsx("div", {
								className: "cc-msg__bubble",
								children: e.text
							}, t);
							if (e.type.startsWith("tool-") || e.type === "dynamic-tool") {
								let n = e.toolName ?? (e.type.startsWith("tool-") ? e.type.slice(5) : "tool"), r = e.state === "output-available";
								return n === "proposeFormulaRule" && r && e.output && typeof e.output == "object" ? /* @__PURE__ */ W.jsx(bp, {
									card: e.output,
									onApplied: re,
									onDismiss: S,
									onRepropose: (e) => g(e)
								}, t) : /* @__PURE__ */ W.jsxs("div", {
									className: "cc-tool-card",
									children: [/* @__PURE__ */ W.jsx("span", { children: r ? "✓" : "⋯" }), /* @__PURE__ */ W.jsxs("span", { children: [(
									// src/client/cast-advisor-island.tsx
									function(e) {
										switch (e) {
											case "inspectBoardData": return "Inspecting board columns & rows";
											case "inspectEdgeCases": return "Scanning for data-hygiene edge cases";
											case "proposeFormulaRule": return "Running full-board dry-run preview";
											default: return "Checking board data";
										}
									})(n), r ? " — complete" : "…"] })]
								}, t);
							}
							return null;
						})
					}, e.id)),
					h && /* @__PURE__ */ W.jsx("div", {
						className: "cc-typing",
						role: "status",
						children: "Analyzing board & streaming response…"
					}),
					/* @__PURE__ */ W.jsx("div", { ref: s })
				]
			}),
			(m || r) && /* @__PURE__ */ W.jsx("div", {
				className: "cc-advisor__error",
				role: "alert",
				children: r || m?.message || "Advisor request failed. Please try again."
			}),
			/* @__PURE__ */ W.jsxs("form", {
				className: "cc-advisor__composer",
				onSubmit: (e) => {
					e.preventDefault(), g();
				},
				children: [/* @__PURE__ */ W.jsx("input", {
					type: "text",
					className: "cc-advisor__input",
					value: t,
					onChange: (e) => n(e.target.value),
					placeholder: "Ask about edge cases or propose a rollup rule…",
					"aria-label": "Message Formula & Rollup Advisor",
					disabled: h
				}), /* @__PURE__ */ W.jsx("button", {
					type: "submit",
					className: "btn btn-primary",
					style: {
						minHeight: "42px",
						padding: "0.45rem 0.95rem"
					},
					disabled: h || t.trim().length === 0,
					children: "Send"
				})]
			})
		]
	});
}
var Sp = /* @__PURE__ */ new WeakMap();
function Cp(e, t) {
	let n = Sp.get(e);
	n || (n = v.createRoot(e), Sp.set(e, n)), n.render(/* @__PURE__ */ W.jsx(xp, { opts: t }));
}
export { Cp as mountCastAdvisor };
