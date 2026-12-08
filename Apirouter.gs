// ===== STANDALONE API ROUTER =====
// Same JSONP pattern used for the Attendance App and Circles app: a
// GitHub Pages-hosted copy of Index.html calls this project as a JSON API
// via <script src> requests, which are never subject to CORS.
//
// Setup: Deploy > New deployment > Web app (Execute as: Me, Access: Anyone),
// then paste the /exec URL into window.RLCC_API_URL at the top of the
// standalone index.html hosted on GitHub Pages.

var API_ALLOWED_FUNCTIONS_ = {
  apiGetBootstrap: apiGetBootstrap,
  apiSaveCareEntry: apiSaveCareEntry,
  apiUpdateCareEntry: apiUpdateCareEntry,
  apiDeleteCareEntry: apiDeleteCareEntry,
  apiGetCareEntries: apiGetCareEntries,
  apiGetPersonHistory: apiGetPersonHistory,
  apiGetDashboardStats: apiGetDashboardStats
};

function handleStandaloneApi_(e) {
  var callback = String((e.parameter && e.parameter.callback) || '').trim();
  var result;

  try {
    if (!callback || !/^[A-Za-z_$][0-9A-Za-z_$]*$/.test(callback)) {
      throw new Error('Invalid callback.');
    }

    var fnName = String((e.parameter && e.parameter.fn) || '').trim();
    var fn = API_ALLOWED_FUNCTIONS_[fnName];
    if (typeof fn !== 'function') {
      throw new Error('Unknown or disallowed function: ' + fnName);
    }

    var args = [];
    var rawArgs = e.parameter && e.parameter.args;
    if (rawArgs) {
      args = JSON.parse(rawArgs);
      if (!Array.isArray(args)) throw new Error('args must be a JSON array.');
    }

    var data = fn.apply(null, args);
    result = { ok: true, data: (data === undefined ? null : data) };
  } catch (err) {
    result = { ok: false, error: err && err.message ? err.message : String(err) };
  }

  return ContentService
    .createTextOutput(callback + '(' + JSON.stringify(result) + ');')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
}