// Renders window.PROJECTS (from projects.js) into the project list.
(function () {
  var list = document.getElementById("project-list");
  var projects = window.PROJECTS || [];

  projects.forEach(function (p) {
    var isPrivate = p.access === "private";

    var item = document.createElement("li");
    item.className = "project-card";

    var link = document.createElement("a");
    link.className = "project-link";
    link.href = p.url;

    var top = document.createElement("span");
    top.className = "project-top";

    var name = document.createElement("span");
    name.className = "project-name";
    name.textContent = p.name;

    var badge = document.createElement("span");
    badge.className = "badge " + (isPrivate ? "badge-private" : "badge-public");
    badge.textContent = isPrivate ? "Private · login required" : "Public";

    top.appendChild(name);
    top.appendChild(badge);

    var desc = document.createElement("span");
    desc.className = "project-desc";
    desc.textContent = p.description;

    var host = document.createElement("span");
    host.className = "project-host";
    host.textContent = p.url.replace(/^https?:\/\//, "") + " →";

    link.appendChild(top);
    link.appendChild(desc);
    link.appendChild(host);
    item.appendChild(link);
    list.appendChild(item);
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
