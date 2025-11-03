var express = require('express');
var router = express.Router();
var fs = require('fs');
var path = require('path');
var ejs = require('ejs');

var publicDir = path.join(__dirname, '..', 'public');

function titleFromName(name){
  return name && name[0].toUpperCase() + name.slice(1);
}

// Auto-register public/*.html and public/*.ejs so they render inside the app layout
try {
  var files = fs.readdirSync(publicDir);
  files.forEach(function(f){
    var ext = path.extname(f).toLowerCase();
    if (ext !== '.html' && ext !== '.ejs') return;

    var full = path.join(publicDir, f);
    var stat;
    try { stat = fs.statSync(full); } catch(e){ return; }
    if (!stat.isFile()) return;

    let name = path.basename(f, ext);
    let routePath = '/' + name;

    let content = fs.readFileSync(full, 'utf8');
    let html;
    try {
      html = (ext === '.ejs') ? ejs.render(content, { title: titleFromName(name) }) : content;
    } catch (renderErr) {
      console.error('Failed to render public file:', full, renderErr);
      return;
    }

    // extract inner body to avoid nested <html>/<head>/<body>
    var bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    var fragment = bodyMatch ? bodyMatch[1] : html
      .replace(/<!doctype[\s\S]*?>/i, '')
      .replace(/<\/?html[^>]*>/gi, '')
      .replace(/<head[\s\S]*?>[\s\S]*?<\/head>/i, '');

    // REMOVE duplicated header/footer from page fragments (layout supplies them)
    fragment = fragment
      .replace(/<header[\s\S]*?<\/header>/i, '')
      .replace(/<footer[\s\S]*?<\/footer>/i, '');

    // ADDED: hoist a leading background div so it renders before the header
    let pre = '';
    const bgMatch = fragment.match(/^\s*(<div[^>]*class=["'][^"']*paws-background[^"']*["'][^>]*>[\s\S]*?<\/div>)/i);
    if (bgMatch && bgMatch[1]) {
      pre = bgMatch[1];
      fragment = fragment.replace(bgMatch[1], '');
    }

    // register both /name and /name.ext
    router.get(routePath, (req, res) => {
      res.render('static', { pre, raw: fragment, title: titleFromName(name) });
    });
    router.get(routePath + ext, (req, res) => {
      res.render('static', { pre, raw: fragment, title: titleFromName(name) });
    });

    if (name === 'index') {
      router.get('/', (req, res) => {
        res.render('static', { pre, raw: fragment, title: 'Paws & Company | Home' });
      });
    }
  });
} catch (err) {
  // ignore if public directory not readable
}

module.exports = router;