      /* ========== 11. APP START: render, routing, keyboard shortcuts ========== */
      const SEO_TITLE = document.title;
      const SEO_DESC = ($('meta[name="description"]') || {}).getAttribute?.("content") || "";
      const SEO = {
        home: { t: SEO_TITLE, d: SEO_DESC },
        research: {
          t: "Research Archive — Muscle, Steroids, Nutrition & Health | ExplainedLab",
          d: "Browse all ExplainedLab reports on muscle growth, steroids and hormones, nutrition, supplements, training and performance — evidence-based and source-cited.",
        },
        about: {
          t: "About ExplainedLab — Independent Science-Based Health Research",
          d: "ExplainedLab publishes independent, evidence-based research on human biology, performance optimization, nutrition and physical health.",
        },
        contact: {
          t: "Contact ExplainedLab — Questions, Corrections & Research Tips",
          d: "Contact ExplainedLab with questions, corrections, research suggestions or collaboration requests.",
        },
        cookies: {
          t: "Cookie Policy | ExplainedLab",
          d: "How ExplainedLab uses cookies and local storage for language, theme and cookie-consent preferences.",
        },
      };
      function seoFor(h) {
        if (h.startsWith("r-")) {
          const r = pub.find((x) => x.id == h.slice(2));
          if (r) {
            const d = String(r.desc || "").replace(/\s+/g, " ").trim();
            return {
              t: r.title + " | ExplainedLab",
              d: d ? (d.length > 158 ? d.slice(0, 155).trim() + "…" : d) : SEO_DESC,
            };
          }
        }
        return SEO[h] || SEO.home;
      }
      function setSeo(h, adm) {
        if (adm) {
          document.title = raw("name") + raw("accent");
          return;
        }
        const s = seoFor(h);
        document.title = s.t;
        [
          ['meta[name="description"]', s.d],
          ['meta[property="og:title"]', s.t],
          ['meta[property="og:description"]', s.d],
          ['meta[name="twitter:title"]', s.t],
          ['meta[name="twitter:description"]', s.d],
        ].forEach(([sel, val]) => {
          const el = $(sel);
          if (el) el.setAttribute("content", val);
        });
      }
      function render() {
        const h = (location.hash || "#home").slice(1);
        if (document.activeElement && document.activeElement.id == "ce") return;
        let b;
        const adm = h == "login" || h.startsWith("admin"),
          edt = h == "admin-editor" && isAdmin;
        if (!edt) pvS = null;
        if (h == "login" || (h.startsWith("admin") && !isAdmin)) b = nav(h) + login();
        else if (edt) b = editorShell();
        else if (h.startsWith("admin")) b = nav(h) + admin(h);
        else b = nav(h) + (pubPage(h) || pubPage("home")) + foot();
        theme(document.documentElement, adm ? {} : effTh());
        $("#cu").textContent = adm ? "" : (site.css || "") + "\n" + elCss("");
        // Keyword-rich page title + description on public pages; short brand only in admin
        setSeo(h, adm);
        document.documentElement.lang = langNow();
        app.innerHTML = b;
        fxSync(document.body, adm ? null : curS(), true);
        if (edt) initEditor();
        cc.ui();
      }
      window.addEventListener("hashchange", () => {
        pg = 1;
        render();
        scrollTo(0, 0);
      });
      window.addEventListener("resize", () => {
        if ($("#sbox")) drawSel();
      });
      window.addEventListener("beforeunload", (e) => {
        if (isDirty) {
          e.preventDefault();
          e.returnValue = "";
        }
      });
      window.addEventListener("keydown", (e) => {
        if (location.hash != "#admin-editor" || !$(".ed")) return;
        const m = e.ctrlKey || e.metaKey,
          k = e.key.toLowerCase(),
          inp = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "");
        if (m && k == "s") {
          e.preventDefault();
          saveSite();
        } else if (m && k == "z" && !inp) {
          e.preventDefault();
          e.shiftKey ? redo() : undo();
        } else if (m && k == "y" && !inp) {
          e.preventDefault();
          redo();
        }
      });
      render();
      sb.auth.getSession().then(({ data }) => {
        isAdmin = !!data.session;
        load();
      });

