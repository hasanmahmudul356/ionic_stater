function cloneWithSelectAndTextAreaValues(elmToClone) {
	// Replacement clone that also clones the values in selects and textareas
	// Based on https://github.com/spencertipping/jquery.fix.clone

	// Clone the element
	var result = elmToClone.cloneNode(true);

	// Handle textareas
	var myTextareas = [];
	var resultTextareas = [];

	// Get all textareas from original and clone
	var originalTextareas = elmToClone.querySelectorAll('textarea');
	var clonedTextareas = result.querySelectorAll('textarea');

	// Also check if the element itself is a textarea
	if (elmToClone.tagName === 'TEXTAREA') {
		myTextareas.push(elmToClone);
		resultTextareas.push(result);
	}

	// Add found textareas
	for (var i = 0; i < originalTextareas.length; i++) {
		myTextareas.push(originalTextareas[i]);
	}
	for (var i = 0; i < clonedTextareas.length; i++) {
		resultTextareas.push(clonedTextareas[i]);
	}

	// Copy textarea values
	for (var i = 0; i < myTextareas.length; i++) {
		if (resultTextareas[i]) {
			resultTextareas[i].value = myTextareas[i].value;
		}
	}

	// Handle selects
	var mySelects = [];
	var resultSelects = [];

	// Get all selects from original and clone
	var originalSelects = elmToClone.querySelectorAll('select');
	var clonedSelects = result.querySelectorAll('select');

	// Also check if the element itself is a select
	if (elmToClone.tagName === 'SELECT') {
		mySelects.push(elmToClone);
		resultSelects.push(result);
	}

	// Add found selects
	for (var i = 0; i < originalSelects.length; i++) {
		mySelects.push(originalSelects[i]);
	}
	for (var i = 0; i < clonedSelects.length; i++) {
		resultSelects.push(clonedSelects[i]);
	}

	// Copy select selected options
	for (var i = 0; i < mySelects.length; i++) {
		if (resultSelects[i]) {
			var originalOptions = mySelects[i].options;
			var clonedOptions = resultSelects[i].options;

			for (var j = 0; j < originalOptions.length; j++) {
				if (originalOptions[j].selected === true) {
					clonedOptions[j].selected = true;
				}
			}
		}
	}

	return result;
}

function getDOMObject(string) {
	// Make string a valid DOM object
	var domObj = document.createElement('div');
	try {
		var temp = document.createElement('div');
		temp.innerHTML = string;
		domObj = temp.firstChild;
		if (!domObj) {
			domObj = document.createElement('div');
			domObj.innerHTML = string;
		}
	} catch (e) {
		domObj = document.createElement('span');
		domObj.innerHTML = string;
	}
	return domObj;
}

function printFrame(frameWindow, content, options) {
	// Print the selected window/iframe
	var def = {
		resolve: function() {},
		reject: function() {},
		promise: function() {
			return this;
		}
	};

	var resolvePromise = function() {};
	var rejectPromise = function() {};

	var promise = {
		then: function(onResolve, onReject) {
			resolvePromise = onResolve;
			rejectPromise = onReject;
			return promise;
		},
		done: function(callback) {
			resolvePromise = callback;
			return promise;
		},
		fail: function(callback) {
			rejectPromise = callback;
			return promise;
		},
		always: function(callback) {
			// Store always callback
			promise.alwaysCallback = callback;
			return promise;
		}
	};

	def.resolve = function() {
		if (resolvePromise) resolvePromise();
		if (promise.alwaysCallback) promise.alwaysCallback();
	};

	def.reject = function(err) {
		if (rejectPromise) rejectPromise(err);
		if (promise.alwaysCallback) promise.alwaysCallback();
	};

	try {
		frameWindow = frameWindow.contentWindow || frameWindow.contentDocument || frameWindow;
		var wdoc = frameWindow.document || frameWindow.contentDocument || frameWindow;

		if (options.doctype) {
			wdoc.write(options.doctype);
		}
		wdoc.write(content);
		wdoc.close();

		var printed = false;
		var callPrint = function() {
			if (printed) {
				return;
			}
			// Fix for IE : Allow it to render the iframe
			frameWindow.focus();
			try {
				// Fix for IE11 - printing the whole page instead of the iframe content
				if (!frameWindow.document.execCommand('print', false, null)) {
					// document.execCommand returns false if it failed
					frameWindow.print();
				}
				// focus body as it is losing focus in iPad and content not getting printed
				document.body.focus();
			} catch (e) {
				frameWindow.print();
			}
			frameWindow.close();
			printed = true;
			def.resolve();
		};

		// Print once the frame window loads - seems to work for the new-window option but unreliable for the iframe
		frameWindow.addEventListener('load', callPrint);
		// Fallback to printing directly if the frame doesn't fire the load event for whatever reason
		setTimeout(callPrint, options.timeout);
	} catch (err) {
		def.reject(err);
	}

	return promise;
}

function printContentInIFrame(content, options) {
	var iframeSelector = options.iframe;
	var $iframe = null;
	var iframeCount = 0;

	if (iframeSelector && typeof iframeSelector === 'string') {
		$iframe = document.querySelector(iframeSelector);
		if ($iframe) {
			iframeCount = 1;
		}
	}

	if (iframeCount === 0) {
		// Create a new iFrame if none is given
		$iframe = document.createElement('iframe');
		$iframe.height = "0";
		$iframe.width = "0";
		$iframe.border = "0";
		$iframe.setAttribute('wmode', 'Opaque');
		$iframe.style.position = "absolute";
		$iframe.style.top = "-999px";
		$iframe.style.left = "-999px";
		document.body.insertBefore($iframe, document.body.firstChild);
	}

	var frameWindow = $iframe;
	return printFrame(frameWindow, content, options)
		.done(function() {
			// Success
			setTimeout(function() {
				// Wait for IE
				if (iframeCount === 0) {
					// Destroy the iframe if created here
					if ($iframe && $iframe.parentNode) {
						$iframe.parentNode.removeChild($iframe);
					}
				}
			}, 1000);
		})
		.fail(function(err) {
			// Use the pop-up method if iframe fails for some reason
			console.error("Failed to print from iframe", err);
			printContentInNewWindow(content, options);
		})
		.always(function() {
			try {
				if (options.deferred && options.deferred.resolve) {
					options.deferred.resolve();
				}
			} catch (err) {
				console.warn('Error notifying deferred', err);
			}
		});
}

function printContentInNewWindow(content, options) {
	// Open a new window and print selected content
	var frameWindow = window.open();
	return printFrame(frameWindow, content, options)
		.always(function() {
			try {
				if (options.deferred && options.deferred.resolve) {
					options.deferred.resolve();
				}
			} catch (err) {
				console.warn('Error notifying deferred', err);
			}
		});
}

function isNode(o) {
	/* http://stackoverflow.com/a/384380/937891 */
	return !!(typeof Node === "object" ? o instanceof Node : o && typeof o === "object" && typeof o.nodeType === "number" && typeof o.nodeName === "string");
}

// Simple Deferred implementation
function createDeferred() {
	var callbacks = {
		done: [],
		fail: [],
		always: [],
		notify: []
	};
	var state = 'pending';
	var result = null;
	var error = null;

	var deferred = {
		resolve: function(value) {
			if (state !== 'pending') return;
			state = 'resolved';
			result = value;
			callbacks.done.forEach(function(cb) { cb(value); });
			callbacks.always.forEach(function(cb) { cb(); });
		},
		reject: function(err) {
			if (state !== 'pending') return;
			state = 'rejected';
			error = err;
			callbacks.fail.forEach(function(cb) { cb(err); });
			callbacks.always.forEach(function(cb) { cb(); });
		},
		notify: function() {
			var args = Array.prototype.slice.call(arguments);
			callbacks.notify.forEach(function(cb) { cb.apply(null, args); });
		},
		promise: function() {
			return {
				then: function(onResolve, onReject) {
					if (state === 'resolved' && onResolve) onResolve(result);
					if (state === 'rejected' && onReject) onReject(error);
					return this;
				},
				done: function(callback) {
					if (state === 'resolved') callback(result);
					else callbacks.done.push(callback);
					return this;
				},
				fail: function(callback) {
					if (state === 'rejected') callback(error);
					else callbacks.fail.push(callback);
					return this;
				},
				always: function(callback) {
					if (state !== 'pending') callback();
					else callbacks.always.push(callback);
					return this;
				},
				notify: function(callback) {
					callbacks.notify.push(callback);
					return this;
				}
			};
		}
	};

	return deferred;
}

export function printPage() {
	// Print a given set of elements
	var options, $this, self = this;
	// console.log("Printing", this, arguments);

	if (self && self.length !== undefined && self[0] && isNode(self[0])) {
		// If `this` is a jQuery-like object
		self = self[0];
	}

	if (isNode(self)) {
		// If `this` is a HTML element
		$this = self;
		if (arguments.length > 0) {
			options = arguments[0];
		}
	} else {
		if (arguments.length > 0) {
			// printPage(selector,options)
			var selector = arguments[0];
			if (typeof selector === 'string') {
				$this = document.querySelector(selector);
				if ($this && isNode($this)) {
					if (arguments.length > 1) {
						options = arguments[1];
					}
				} else {
					// printPage(options)
					options = arguments[0];
					$this = document.querySelector('html');
				}
			} else if (isNode(selector)) {
				$this = selector;
				if (arguments.length > 1) {
					options = arguments[1];
				}
			} else {
				// printPage(options)
				options = arguments[0];
				$this = document.querySelector('html');
			}
		} else {
			// printPage()
			$this = document.querySelector('html');
		}
	}

	// Default options
	var defaults = {
		globalStyles: true,
		mediaPrint: false,
		stylesheet: null,
		noPrintSelector: ".no-print",
		iframe: true,
		append: null,
		prepend: null,
		manuallyCopyFormValues: true,
		deferred: createDeferred(),
		timeout: 750,
		title: null,
		doctype: '<!doctype html>'
	};

	// Merge with user-options
	options = Object.assign({}, defaults, (options || {}));

	var $styles = [];

	if (options.globalStyles) {
		// Apply the styles from the current sheet to the printed page
		var styleNodes = document.querySelectorAll('style, link, meta, base, title');
		$styles = Array.prototype.slice.call(styleNodes);
	} else if (options.mediaPrint) {
		// Apply the media-print stylesheet
		var mediaPrintNodes = document.querySelectorAll('link[media=print]');
		$styles = Array.prototype.slice.call(mediaPrintNodes);
	}

	if (options.stylesheet) {
		// Add a custom stylesheet if given
		var link = document.createElement('link');
		link.rel = 'stylesheet';
		link.href = options.stylesheet;
		$styles.push(link);
	}

	// Create a copy of the element to print
	var copy = cloneWithSelectAndTextAreaValues($this);

	// Wrap it in a span to get the HTML markup string
	var wrapper = document.createElement('span');
	wrapper.appendChild(copy);

	// Remove unwanted elements
	var noPrintElements = wrapper.querySelectorAll(options.noPrintSelector);
	for (var i = 0; i < noPrintElements.length; i++) {
		var el = noPrintElements[i];
		if (el.parentNode) {
			el.parentNode.removeChild(el);
		}
	}

	// Add in the styles
	for (var i = 0; i < $styles.length; i++) {
		wrapper.appendChild(cloneWithSelectAndTextAreaValues($styles[i]));
	}

	// Update title
	if (options.title) {
		var title = wrapper.querySelector('title');
		if (!title) {
			title = document.createElement('title');
			wrapper.appendChild(title);
		}
		title.textContent = options.title;
	}

	// Appended content
	if (options.append) {
		var appendContent = getDOMObject(options.append);
		if (appendContent) {
			wrapper.appendChild(appendContent);
		}
	}

	// Prepended content
	if (options.prepend) {
		var prependContent = getDOMObject(options.prepend);
		if (prependContent) {
			wrapper.insertBefore(prependContent, wrapper.firstChild);
		}
	}

	if (options.manuallyCopyFormValues) {
		// Manually copy form values into the HTML for printing user-modified input fields
		var inputs = wrapper.querySelectorAll('input');
		for (var i = 0; i < inputs.length; i++) {
			var field = inputs[i];
			if (field.type === 'radio' || field.type === 'checkbox') {
				if (field.checked) {
					field.setAttribute('checked', 'checked');
				}
			} else {
				field.setAttribute('value', field.value);
			}
		}

		var selects = wrapper.querySelectorAll('select');
		for (var i = 0; i < selects.length; i++) {
			var field = selects[i];
			var selectedOptions = field.querySelectorAll(':checked');
			for (var j = 0; j < selectedOptions.length; j++) {
				selectedOptions[j].setAttribute('selected', 'selected');
			}
		}

		var textareas = wrapper.querySelectorAll('textarea');
		for (var i = 0; i < textareas.length; i++) {
			var field = textareas[i];
			field.textContent = field.value;
		}
	}

	// Get the HTML markup string
	var content = wrapper.innerHTML;

	// Notify with generated markup & cloned elements - useful for logging, etc
	try {
		options.deferred.notify('generated_markup', content, wrapper);
	} catch (err) {
		console.warn('Error notifying deferred', err);
	}

	// Destroy the copy
	if (wrapper.parentNode) {
		wrapper.parentNode.removeChild(wrapper);
	}

	if (options.iframe) {
		// Use an iframe for printing
		try {
			printContentInIFrame(content, options);
		} catch (e) {
			// Use the pop-up method if iframe fails for some reason
			console.error("Failed to print from iframe", e.stack, e.message);
			printContentInNewWindow(content, options);
		}
	} else {
		// Use a new window for printing
		printContentInNewWindow(content, options);
	}

	return this;
}