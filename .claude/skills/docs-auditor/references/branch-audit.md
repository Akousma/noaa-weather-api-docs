# Auditing a branch

Audit only what the branch changes. Never switch branches, and read
everything from the branch, not the working copy.

In the commands below, `<docs>` is the docs folders site-config.md names.
If there is no local branch by that name, use `origin/<branch>`.

1. List the changed files with
   `git diff --name-status main...<branch> -- <docs>`.
2. Read each added (`A`), modified (`M`) or renamed (`R`) file at its new
   path with `git show <branch>:<path>`, and audit it in full. A renamed
   file can break its own relative links by moving.
3. For each deleted (`D`) or renamed file, find links to its old location:
   - Read its old frontmatter with `git show main:<old path>`. If it sets a
     `slug`, that is its page URL. Otherwise the URL is its path under the
     docs folder without the extension, such as
     `/troubleshooting/api-down/`; an `index.md` takes its folder's URL,
     such as `/troubleshooting/`.
   - Search the branch for its file name (`api-down.md`) and its page URL
     with `git grep -n -F <text> <branch> -- <docs>`.
   - A file name can match links to a different file with the same name in
     another folder. Resolve each match from the folder of the file it is
     in. Report it as Broken only if it resolves to the old path. If you
     can't tell, list it under "Not verified".
4. For each deleted or renamed file, check the branch's sidebar file
   (`git show <branch>:sidebars.js`; if there is none, find the sidebar
   path in the branch's docusaurus.config.js). If it still lists the old
   doc ID, report it as Broken: the site build will fail. The doc ID is the
   `id` in the old frontmatter, or else the path under the docs folder
   without the extension, such as `troubleshooting/index`.
5. If a changed file is a partial, find the pages that render it with
   `git grep -l -F <file name> <branch> -- <docs>` and audit them.
6. Check link targets against the branch's files
   (`git ls-tree -r --name-only <branch> -- <docs>`).
