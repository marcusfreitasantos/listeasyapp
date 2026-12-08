"use strict";

// Installed from shims/glob-14.0.8.tgz. Rebuild with:
// npm pack ./shims/glob7 --pack-destination ./shims

const { glob, globSync, hasMagic } = require("glob14");

function globCallback(pattern, options, callback) {
  if (typeof options === "function") {
    callback = options;
    options = undefined;
  }

  glob(pattern, options || {}).then(
    (matches) => callback(null, matches),
    (error) => callback(error),
  );
}

globCallback.sync = function sync(pattern, options) {
  return globSync(pattern, options || {});
};

globCallback.hasMagic = hasMagic;
globCallback.Glob = globCallback;

module.exports = globCallback;
