var express = require('express');
var router = express.Router();
var fs = require('fs');
var path = require('path');
var ejs = require('ejs');

var publicDir = path.join(__dirname, '..', 'public');

function titleFromName(name){
  return name && name[0].toUpperCase() + name.slice(1);
}

// REMOVED: explicit root view so index.html can drive the home page via layout
// router.get('/', function(req, res, next) {
//   res.render('index', { title: 'Home' });
// });

// Auto-register public/*.html and public/*.ejs so they render inside the app layout (restores header/footer)
try {
  var files = fs.readdirSync(publicDir);
  files.forEach(function(f){
    var ext = path.extname(f).toLowerCase();
    if (ext !== '.html' && ext !== '.ejs') return;
    // REMOVED: earlier skip for index.* (we want to handle index now)
    // if (f === 'index.html' || f === 'index.ejs') return; // already handled by root

    var full = path.join(publicDir, f);
    var stat;
    try { stat = fs.statSync(full); } catch(e){ return; }
    if (!stat.isFile()) return;

    let name = path.basename(f, ext);
    let routePath = '/' + name;

    // read file and produce final HTML (render .ejs templates)
    let content = fs.readFileSync(full, 'utf8');
    let html;
    try {
      if (ext === '.ejs') {
        // render EJS template (synchronous render from string)
        html = ejs.render(content, { title: titleFromName(name) });
      } else {
        html = content;
      }
    } catch (renderErr) {
      // on render error, skip registering this file
      console.error('Failed to render public file:', full, renderErr);
      return;
    }

    // extract inner body to avoid nested <html>/<head>/<body>
    var bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    var fragment = bodyMatch ? bodyMatch[1] : html
      .replace(/<!doctype[\s\S]*?>/i, '')
      .replace(/<\/?html[^>]*>/gi, '')
      .replace(/<head[\s\S]*?>[\s\S]*?<\/head>/i, '');

    // ADDED: strip duplicated page-level header/footer; layout supplies them
    fragment = fragment
      .replace(/<header[\s\S]*?<\/header>/i, '')
      .replace(/<footer[\s\S]*?<\/footer>/i, '');

    // register both /name and /name.ext
    router.get(routePath, (req, res, next) => {
      res.render('static', { raw: fragment, title: titleFromName(name) });
    });
    router.get(routePath + ext, (req, res, next) => {
      res.render('static', { raw: fragment, title: titleFromName(name) });
    });

    // ADDED: make index.* drive the home page at "/"
    if (name === 'index') {
      router.get('/', (req, res, next) => {
        res.render('static', { raw: fragment, title: 'Paws & Company | Home' });
      });
    }
  });
} catch (err) {
  // ignore if public directory not readable
}

module.exports = router;