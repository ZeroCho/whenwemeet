var gulp = require('gulp');
var	minifycss = require('gulp-clean-css');
var	autoprefixer = require('gulp-autoprefixer');
var	uglify = require('gulp-uglify');
var	concat = require('gulp-concat');
var	rename = require('gulp-rename');
var	nodemon = require('gulp-nodemon');
var	livereload = require('gulp-livereload');
//var compass = require('gulp-compass');
var	del = require('del');
var renderView = require('./render-view');
var fs = require('node:fs/promises');
var render = require('node:util').promisify(renderView);
var	plumber = require('gulp-plumber');
var	path = require('path');

var	dir = {
	sass: {
		root: 'www/sass/',
		src: 'www/sass/*.sass',
		cssSrc: 'www/css',
		compassSrc: 'www/sass'
	},
	css: {
		root: 'www/css/',
		filename: 'whenwemeet.css'
	},
	js: {
		root: 'www/js/',
		src: 'www/js/*.js',
		filename: 'whenwemeet.js'
	},
	dust: {
		src: 'views/*.dust'
	},
	dist: {
		root: 'www/dist/',
		js: 'www/dist/whenwemeet.js',
		css: 'www/dist/whenwemeet.css'
	},
	www: {
		root: 'www/'
	}
};
	
gulp.task('watch', function () {
	livereload.listen();
	gulp.watch(dir.js.src, gulp.series('scripts'));
	gulp.watch(dir.sass.src, gulp.series('styles'));
	gulp.watch(dir.dust.src, gulp.series('dust'));
	return gulp.watch([dir.dist.css, dir.dist.js]).on('change', livereload.changed);
	//gulp.watch(['www/phonegapHandler.js'], function (event) {
	//	gulp.src(event.path)
	//		.pipe(plumber())
	//		.pipe(gulp.dest(dir.www.root))
	//		.pipe(livereload());
	//});
});
gulp.task('serve:app', function () {
	return nodemon({
		script: './bin/www'
	});
});
gulp.task('styles',function () {
	return gulp.src(dir.dist.css)
		.pipe(plumber())
	//	.pipe(compass({
	//		css: dir.js.dest,
	//		sass: dir.sass.compassSrc
	//	}))
		.pipe(autoprefixer('last 2 version', 'safari 5', 'ie 8', 'ie9', 'opera 12.1', 'ios 6'))
		.pipe(rename('whenwemeet.css'))
	 	.pipe(gulp.dest(dir.dist.root))
		.pipe(minifycss())
		.pipe(rename({suffix: '.min'}))
		.pipe(gulp.dest(dir.dist.root));
});
gulp.task('clean', function (done) {
	del([dir.dist.root + 'whenwemeet.min.js', dir.dist.root + 'whenwemeet.js'], done);
});

gulp.task('js:concat', function () {
	return gulp
		.src([
			'www/js/wwm.js',
			'www/js/wwm.model.js',
			'www/js/wwm.shell.js',
			dir.js.src
		])
		.pipe(plumber())
		.pipe(concat(dir.js.filename))
		.pipe(gulp.dest(dir.dist.root));

});
gulp.task('js:uglify', function () {
	return gulp.src(dir.dist.root + dir.js.filename)
		.pipe(plumber())
		.pipe(uglify())
		.pipe(rename({suffix: '.min'}))
		.pipe(gulp.dest(dir.dist.root));
});
gulp.task('dust', async function () {
	for (const file of await fs.readdir('views')) {
		if (!file.endsWith('.dust') || file.startsWith('_')) continue;
		const html = await render(file, {title: '우리언제만나'});
		const target = path.join(dir.www.root, path.basename(file, '.dust') + '.html');
		await fs.writeFile(target, html);
		livereload.changed(target);
	}
});

gulp.task('scripts', gulp.series('js:concat', 'js:uglify'));
gulp.task('build', gulp.parallel('styles', 'scripts', 'dust'));
gulp.task('serve', gulp.series('build', 'serve:app'));
gulp.task('product', gulp.series('clean', 'build', gulp.parallel('serve:app', 'watch')));
gulp.task('default', gulp.series('product'));
