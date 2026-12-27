(function () {
  var p = new URLSearchParams(window.location.search).get("mode");
  var m =
    p === "full"
      ? "full"
      : p === "lite"
        ? "lite"
        : window.matchMedia &&
            window.matchMedia(
              // Second query keeps landscape phones (wider than 768px) in lite.
              "(max-width: 768px) and (pointer: coarse), (max-height: 500px) and (pointer: coarse)"
            ).matches
          ? "lite"
          : "full";
  document.documentElement.dataset.cpMode = m;
})();
