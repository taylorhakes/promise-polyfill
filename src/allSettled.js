function allSettled(arr) {
  var P = this;
  return new P(function(resolve, reject) {
    var promiseResolve = P.resolve;
    if (typeof promiseResolve !== 'function') {
      return reject(new TypeError('Promise.resolve is not a function'));
    }
    if (!(arr && typeof arr.length !== 'undefined')) {
      return reject(
        new TypeError(
          typeof arr +
            ' ' +
            arr +
            ' is not iterable(cannot read property Symbol(Symbol.iterator))'
        )
      );
    }
    var args = Array.prototype.slice.call(arr);
    // A custom then can call a handler synchronously and still throw.
    var remaining = args.length + 1;

    function checkDone() {
      if (--remaining === 0) resolve(args);
    }

    function resolveElement(i) {
      var called = false;
      function settle(record) {
        if (called) return;
        called = true;
        args[i] = record;
        checkDone();
      }

      promiseResolve.call(P, args[i]).then(
        function(value) {
          settle({ status: 'fulfilled', value: value });
        },
        function(reason) {
          settle({ status: 'rejected', reason: reason });
        }
      );
    }

    for (var i = 0; i < args.length; i++) {
      resolveElement(i);
    }
    checkDone();
  });
}

export default allSettled;
