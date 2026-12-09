/* Sweet Snow website activity. In-store and kiosk purchases are not observable
   here, so this module never emits purchase or successful form-conversion events. */
(function () {
  "use strict";
  var config = window.SWEET_SNOW_ANALYTICS_CONFIG || {};
  var measurementId = config.measurementId;
  var adsId = config.adsId;
  var hasMeasurementId = /^G-[A-Z0-9]+$/.test(measurementId || "");
  var hasAdsId = /^AW-[0-9]+$/.test(adsId || "");
  if (!hasMeasurementId && !hasAdsId) return;
  if (window.__sweetSnowAnalyticsStarted) return;
  if (!/^(www\.)?sweetsnow\.org$/.test(window.location.hostname)) return;
  if (navigator.globalPrivacyControl === true || navigator.doNotTrack === "1") return;
  window.__sweetSnowAnalyticsStarted = true;

  // Section ids on / (photo-studio design) and on /community (menu page).
  var sections = {
    menu: "menu", layers: "how_its_made", extras: "extras", visit: "visit",
    "coming-soon": "coming_soon", cups: "cup_bingsu", ideas: "ideas",
    bingsu: "bingsu", toppings: "toppings", hot: "hot_and_fresh",
    comingSoon: "coming_soon", vote: "vote", catering: "catering"
  };
  function referrerOrigin() {
    try { return document.referrer ? new URL(document.referrer).origin + "/" : ""; }
    catch (_) { return ""; }
  }
  // Never send raw URL queries, hashes, form text, emails, or other customer details.
  var safePage = window.location.origin + window.location.pathname;
  var ga4Page = safePage;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  if (hasMeasurementId) window.gtag("set", "send_page_view", false);
  var tagOptions = {
    page_location: safePage,
    page_referrer: referrerOrigin(),
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  };
  // The Ads base tag sends its normal page view. This does not create a
  // conversion; no conversion action has been confirmed for this site.
  if (hasAdsId) window.gtag("config", adsId, tagOptions);
  if (hasMeasurementId) {
    // Only recognize public campaign links that Sweet Snow actually published.
    // Match the entire tuple; keep arbitrary query values and URLs out of GA4.
    var query = new URLSearchParams(window.location.search);
    var campaignKeys = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
    var grant = [
      ["instagram", "organic_social", "dec_local_discovery", "find_us_story"],
      ["instagram", "organic_social", "dec_local_discovery", "croffle_coffee_story"],
      ["google", "organic", "gbp_dec_2026", "featured_menu"],
      ["google", "organic", "gbp_dec_2026", "find_the_counter"],
      ["google", "organic", "gbp_dec_2026", "biscoff_cup"],
      ["google", "organic", "gbp_dec_2026", "croffle_coffee"]
    ].find(function (r) {
      return campaignKeys.every(function (p, i) {
        return query.getAll(p).length === 1 && query.get(p) === r[i];
      });
    });
    // Rebuild the measurement URL from the constants, never from the incoming
    // query. This lets GA4 read UTMs from page_location without forwarding other data.
    if (grant) {
      var approved = new URLSearchParams();
      campaignKeys.forEach(function (key, i) { approved.set(key, grant[i]); });
      ga4Page += "?" + approved.toString();
    }
    var campaign = grant ? { campaign_source: grant[0], campaign_medium: grant[1],
      campaign_name: grant[2], campaign_content: grant[3] } : {};
    window.gtag("config", measurementId, Object.assign({}, tagOptions, campaign, { page_location: ga4Page, send_page_view: false }));
  }
  if (hasMeasurementId) event("page_view", {});
  var script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(hasAdsId ? adsId : measurementId);
  document.head.appendChild(script);

  function event(name, values) {
    // Engagement events are GA4-only so they cannot be interpreted as Ads
    // conversions when an Ads base tag is the only configured destination.
    if (!hasMeasurementId) return;
    window.gtag("event", name, Object.assign({ send_to: measurementId, page_location: ga4Page }, values));
  }
  function isPickupDestination(url) {
    return url.protocol === "https:" && url.hostname === "cash.app" &&
      url.pathname === "/$sweetsnowus";
  }
  function isDeliveryDestination(url) {
    return url.protocol === "https:" && url.hostname === "www.doordash.com" &&
      url.pathname.indexOf("/store/sweet-snow-garden-grove-52186263/") === 0;
  }
  function isDirectionsDestination(url) {
    return url.protocol === "https:" && /^(www\.)?google\.com$/.test(url.hostname) &&
      url.pathname === "/maps/search/" && url.searchParams.get("api") === "1" &&
      url.searchParams.has("query");
  }
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button > 0) return;
    var link = e.target.closest && e.target.closest("a[href]");
    if (!link) return;
    var url;
    try { url = new URL(link.href, window.location.href); } catch (_) { return; }
    // These are click intentions only, not purchases or ad conversions. URLs,
    // queries, link labels, and customer data are deliberately never sent.
    if (isPickupDestination(url)) {
      event("order_online_click", {});
    } else if (isDeliveryDestination(url)) {
      event("delivery_click", {});
    } else if (isDirectionsDestination(url)) {
      event("directions_click", {});
    } else if (url.origin === window.location.origin) {
      var section = sections[url.hash.slice(1)];
      if (section) event("navigate_section", { section_name: section });
    } else if (/^(www\.)?instagram\.com$/.test(url.hostname)) {
      event("instagram_click", { destination: "instagram" });
    }
  });
  document.addEventListener("submit", function (e) {
    if (e.defaultPrevented) return;
    // These are attempts only: the legacy forms do not have a confirmed backend.
    if (e.target.id === "voteForm") event("vote_submission_attempt", {});
    if (e.target.id === "ideaForm") event("idea_submission_attempt", {});
  });
  function observeSections() {
    if (!("IntersectionObserver" in window)) return;
    var seen = new Set();
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.5) return;
        var id = entry.target.closest("section").id;
        if (!sections[id] || seen.has(id)) return;
        seen.add(id);
        event("view_menu_section", { section_name: sections[id] });
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    Object.keys(sections).forEach(function (id) {
      var section = document.getElementById(id);
      var heading = section && section.querySelector("h2");
      if (heading && section.tagName === "SECTION") observer.observe(heading);
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", observeSections, { once: true });
  else observeSections();
})();
