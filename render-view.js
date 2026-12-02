const fs = require('node:fs');
const path = require('node:path');
const dust = require('dustjs-linkedin');
require('./www/bower_components/dustjs-linkedin-helpers/dist/dust-helpers');

const views = path.join(__dirname, 'views');
dust.config.whitespace = true;
dust.config.cache = false;
dust.onLoad = (name, done) => {
  const file = path.resolve(views, name + '.dust');
  if (path.dirname(file) !== views) return done(new Error('Invalid view path'));
  fs.readFile(file, 'utf8', done);
};

module.exports = function renderView(file, data, done) {
  dust.render(path.basename(file, '.dust'), data, done);
};
