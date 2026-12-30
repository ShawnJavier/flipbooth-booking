// FlipBooth website booking form - Google Apps Script
// Run setup() once to create (or reconnect to) the dedicated booking spreadsheet.
// Deploy as a Web app: Execute as Me; Who has access: Anyone.

const TEAM = 'info@flipbooth.com.au';
const SITE = 'https://flipbooth.com.au/';
const TZ = 'Australia/Adelaide';
const TAB = 'Website bookings';
const SPREADSHEET_PROPERTY = 'SPREADSHEET_ID';

// [key, label, required]
const FIELDS = [
  ['name', 'Full name', 1],
  ['email', 'Email address', 1],
  ['phone', 'Phone number', 1],
  ['contact', 'Best contact method'],
  ['eventType', 'Event type', 1],
  ['eventOther', 'Other event type'],
  ['guests', 'Guests', 1],
  ['celebrant', 'Person celebrating / company', 1],
  ['date', 'Event date', 1],
  ['eventVenue', 'Event venue address', 1],
  ['venue', 'Venue access and requirements', 1],
  ['location', 'Setup location', 1],
  ['start', 'Service start time', 1],
  ['end', 'Service end time', 1],
  ['early', 'Early setup', 1],
  ['readyBy', 'Fully set up by'],
  ['access', 'Setup / access instructions'],
  ['package', 'Package', 1],
  ['addons', 'Add-ons'],
  ['holiday', 'Public holiday', 1],
  ['notes', 'Additional requests or notes'],
  ['terms', 'Booking, payment and cancellation terms', 1],
  ['provide', 'Client will provide', 1],
  ['provideAll', 'All items confirmed', 1],
  ['photo', 'Photo consent', 1],
  ['video', 'Video consent', 1],
  ['dateAck', 'Date change policy', 1],
  ['conductAck', 'Equipment and guest conduct', 1],
  ['source', 'How did you hear about us', 1],
  ['referrer', 'Referred by'],
  ['sourceOther', 'Other source'],
  ['signature', 'Digital signature', 1]
];

// Run once from the Apps Script editor.
// Creates a dedicated spreadsheet the first time; later runs reuse it.
function setup() {
  const properties = PropertiesService.getScriptProperties();
  let spreadsheetId = properties.getProperty(SPREADSHEET_PROPERTY);
  let ss;

  if (spreadsheetId) {
    ss = SpreadsheetApp.openById(spreadsheetId);
  } else {
    ss = SpreadsheetApp.create('FlipBooth - Website Bookings');
    properties.setProperty(SPREADSHEET_PROPERTY, ss.getId());
  }

  let sheet = ss.getSheetByName(TAB);
  if (!sheet) {
    sheet = ss.insertSheet(TAB);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(
      ['Submitted', 'ID', 'Client email sent', 'Team email sent']
        .concat(FIELDS.map(f => f[1]))
    );
  }

  // Add the retry trigger only if one does not already exist.
  const hasRetryTrigger = ScriptApp.getProjectTriggers().some(
    trigger => trigger.getHandlerFunction() === 'retryEmails'
  );
  if (!hasRetryTrigger) {
    ScriptApp.newTrigger('retryEmails').timeBased().everyMinutes(15).create();
  }

  // Request email permission during setup.
  MailApp.getRemainingDailyQuota();

  Logger.log('Booking spreadsheet: ' + ss.getUrl());
}

// Returns the dedicated booking sheet created by setup().
function getBookingSheet() {
  const spreadsheetId = PropertiesService.getScriptProperties()
    .getProperty(SPREADSHEET_PROPERTY);

  if (!spreadsheetId) {
    throw new Error('Booking spreadsheet not configured. Run setup() first.');
  }

  const sheet = SpreadsheetApp.openById(spreadsheetId).getSheetByName(TAB);
  if (!sheet) {
    throw new Error('The "' + TAB + '" tab was not found in the booking spreadsheet.');
  }

  return sheet;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  let lockAcquired = false;

  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error('Missing request data');
    }

    const body = JSON.parse(e.postData.contents);
    if (body.website) {
      return reply({ ok: false, error: 'rejected' });
    }

    const answers = body.answers || {};
    const a = {};

    FIELDS.forEach(f => {
      a[f[0]] = String(answers[f[0]] || '').trim().slice(0, 2000);
      if (f[2] && !a[f[0]]) {
        throw new Error('Missing ' + f[1]);
      }
    });

    if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(a.email)) {
      throw new Error('Invalid email');
    }

    if (a.provide.split('\n').length < 4) {
      throw new Error('Responsibilities not confirmed');
    }

    lock.waitLock(20000);
    lockAcquired = true;

    const sheet = getBookingSheet();
    const id = Utilities.base64Encode(
      Utilities.computeDigest(
        Utilities.DigestAlgorithm.SHA_256,
        JSON.stringify(a),
        Utilities.Charset.UTF_8
      )
    );

    const found = sheet.getRange('B:B')
      .createTextFinder(id)
      .matchEntireCell(true)
      .findNext();

    let row = found && found.getRow();

    if (!row) {
      const cache = CacheService.getScriptCache();
      const key = 'n:' + a.email.toLowerCase();
      const count = Number(cache.get(key) || 0);

      if (count >= 5) {
        throw new Error('Too many submissions');
      }

      cache.put(key, String(count + 1), 21600);

      sheet.appendRow(
        [new Date(), safe(id), '', '']
          .concat(FIELDS.map(f => safe(a[f[0]])))
      );

      SpreadsheetApp.flush();
      row = sheet.getLastRow();
    }

    return reply({
      ok: true,
      emailed: send(sheet, row)
    });

  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'not saved' });

  } finally {
    if (lockAcquired) {
      lock.releaseLock();
    }
  }
}

// Sends whichever emails are still unsent for a row.
// Returns true if the client's confirmation email was sent.
function send(sheet, row) {
  const v = sheet.getRange(row, 1, 1, 4 + FIELDS.length).getValues()[0];
  const a = {};

  FIELDS.forEach((f, i) => {
    a[f[0]] = v[4 + i] instanceof Date
      ? Utilities.formatDate(
          v[4 + i],
          SpreadsheetApp.getActive().getSpreadsheetTimeZone(),
          f[0] === 'date' ? 'yyyy-MM-dd' : 'HH:mm'
        )
      : String(v[4 + i]);
  });

  const when = Utilities.formatDate(v[0], TZ, 'd MMMM yyyy, h:mm a z');
  const date = a.date.split('-').reverse().join('/');

  const table = keys =>
    '<table style="width:100%;border-collapse:collapse">' +
    FIELDS.filter(f => !keys || keys.includes(f[0])).map(f =>
      '<tr><td style="padding:8px;border-bottom:1px solid #e2d8cc;width:40%;vertical-align:top;color:#75625a">' +
      f[1] +
      '</td><td style="padding:8px;border-bottom:1px solid #e2d8cc">' +
      html(f[0] === 'date' ? date : a[f[0]] || '—') +
      '</td></tr>'
    ).join('') +
    '</table>';

  const page = (title, content) =>
    '<div style="background:#f8f5f0;padding:16px;font-family:Arial,sans-serif;color:#3b2a22"><div style="max-width:640px;margin:auto;background:#fff">' +
    '<div style="background:#4f2b1d;color:#fff;padding:20px;font:28px Georgia,serif">FlipBooth</div><div style="padding:20px"><h2 style="font-family:Georgia,serif;color:#4f2b1d">' +
    title +
    '</h2>' +
    content +
    '<p><a href="' + SITE + '" style="color:#4f2b1d">' + SITE + '</a></p></div></div></div>';

  const mail = (column, to, replyTo, subject, content) => {
    if (v[column - 1] === 'yes') {
      return true;
    }

    try {
      MailApp.sendEmail({
        to: to,
        replyTo: replyTo,
        name: 'FlipBooth',
        subject: subject,
        htmlBody: content,
        body: subject + '\nSubmitted: ' + when + '\n\n' +
          FIELDS.map(f => f[1] + ': ' + (a[f[0]] || '—')).join('\n') +
          '\n\n' + SITE
      });

      sheet.getRange(row, column).setValue('yes');
      return true;

    } catch (err) {
      console.error('Email failed, row ' + row + ': ' + err);
      return false;
    }
  };

  const client = mail(
    3,
    a.email,
    TEAM,
    'FlipBooth | Booking Form Submission Confirmation',
    page(
      'Thank you, ' + html(a.name),
      '<p>Thank you for completing your booking form. We have successfully received your responses, and a copy is below.</p>' +
      '<p>This confirms receipt of your booking details. It does not necessarily confirm any changes or additional requests. Your date is secured once the required deposit is received.</p>' +
      table() +
      '<p>Submitted ' + when + '</p>'
    )
  );

  mail(
    4,
    TEAM,
    a.email,
    ('NEW BOOKING FORM | ' + a.name + ' | ' + date).replace(/[\r\n]+/g, ' '),
    page(
      'New booking form',
      '<p>Submitted ' + when + '</p>' +
      '<h3>Client contact</h3>' +
      table(['name', 'email', 'phone', 'contact']) +
      '<h3>Key booking details</h3>' +
      table([
        'date', 'start', 'end', 'eventVenue', 'venue', 'location',
        'eventType', 'eventOther', 'package', 'addons', 'early',
        'readyBy', 'holiday'
      ]) +
      '<h3>Full response</h3>' +
      table()
    )
  );

  return client;
}

// Automatically retries any client or team emails that have not been sent.
function retryEmails() {
  const lock = LockService.getScriptLock();

  if (!lock.tryLock(1000)) {
    return;
  }

  try {
    const sheet = getBookingSheet();
    sheet.getDataRange().getValues().forEach((v, i) => {
      if (i && v[1] && (v[2] !== 'yes' || v[3] !== 'yes')) {
        send(sheet, i + 1);
      }
    });

  } finally {
    lock.releaseLock();
  }
}

// The leading apostrophe stores text as text (no formulas, no date conversion).
const safe = s => s ? "'" + s : '';

const html = s => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/\n/g, '<br>');

const reply = o =>
  ContentService.createTextOutput(JSON.stringify(o))
    .setMimeType(ContentService.MimeType.JSON);
