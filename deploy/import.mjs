// Run inside site-cms. Validate every record before touching the shared database.
import { openStore } from './store.mjs'
import { readFileSync } from 'node:fs'
const { schema, entries } = JSON.parse(readFileSync(0, 'utf8'))
const slug = 'crownpro', name = 'CrownPro'
const check = openStore(':memory:')
const site = check.createSite(slug, name, schema)
for (const row of entries) {
  row.fields = check.saveEntry(site, row.collection, row.slug, {
    fields: row.fields, revision: 0, action: 'publish',
  }).fields
}
if (entries.length !== 49 || entries.some(row => row.collection.startsWith('blog-'))) throw Error('Unexpected initial record count')
const { db } = openStore(process.env.CMS_DB)
db.exec('BEGIN IMMEDIATE')
try {
  const current = db.prepare('SELECT schema_json FROM sites WHERE slug=?').get(slug)
  const existing = current ? JSON.parse(current.schema_json) : {}
  const updated = { ...existing }
  const insert = db.prepare('INSERT INTO entries (site,collection,slug,draft,published,revision,published_revision) VALUES (?,?,?,?,?,1,1)')
  if (!current) db.prepare('INSERT INTO sites (slug,name,schema_json) VALUES (?,?,?)').run(slug,name,JSON.stringify(schema))
  for (const [collection, definition] of Object.entries(schema)) {
    const old = existing[collection]
    const rows = entries.filter(row => row.collection === collection)
    if (!old) {
      updated[collection] = definition
      for (const row of rows) {
        const json = JSON.stringify(row.fields)
        insert.run(slug,collection,row.slug,json,json)
      }
      continue
    }
    const additions = definition.fields.filter(field => !old.fields.some(f => f.key === field.key))
    if (!additions.length) continue
    updated[collection] = {...old, fields:[...old.fields,...additions]}
    const defaults = Object.fromEntries(additions.map(({key}) => [key,old.singleton ? rows[0].fields[key] : undefined]))
    const merge = value => value === null ? null : JSON.stringify({...defaults,...JSON.parse(value)})
    for (const row of db.prepare('SELECT * FROM entries WHERE site=? AND collection=?').all(slug,collection)) {
      db.prepare(`UPDATE entries SET draft=?, published=?, revision=revision+1,
        published_revision=CASE WHEN published_revision=revision THEN revision+1 ELSE published_revision END
        WHERE site=? AND collection=? AND slug=?`).run(merge(row.draft),merge(row.published),slug,collection,row.slug)
    }
  }
  db.prepare('UPDATE sites SET schema_json=? WHERE slug=?').run(JSON.stringify(updated),slug)
  db.exec('COMMIT')
  console.log('CrownPro collections', Object.keys(updated).length)
} catch (error) {
  db.exec('ROLLBACK')
  throw error
}
