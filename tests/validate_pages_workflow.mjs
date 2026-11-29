import fs from "node:fs";
import assert from "node:assert/strict";

const workflow = fs.readFileSync(".github/workflows/pages.yml", "utf8");
const deployAction = "uses: actions/deploy-pages@v4";
assert.equal((workflow.match(/uses: actions\/deploy-pages@v4/g) ?? []).length, 3, "Pages deploy must have exactly three bounded attempts.");

const first = workflow.match(/- name: Deploy to GitHub Pages \(attempt 1\)[\s\S]*?(?=\n      - name: |\n$)/)?.[0];
const second = workflow.match(/- name: Deploy to GitHub Pages \(attempt 2\)[\s\S]*?(?=\n      - name: |\n$)/)?.[0];
const third = workflow.match(/- name: Deploy to GitHub Pages \(attempt 3\)[\s\S]*?(?=\n      - name: |\n$)/)?.[0];
assert.ok(first && second && third, "All three deployment attempts must be present.");
assert.ok(first.includes(deployAction) && first.includes("continue-on-error: true"), "Attempt 1 must allow a bounded retry.");
assert.ok(second.includes(deployAction) && second.includes("continue-on-error: true"), "Attempt 2 must allow the final retry.");
assert.ok(third.includes(deployAction) && !third.includes("continue-on-error: true"), "Attempt 3 must be the final fail-fast deployment.");
assert.ok(workflow.includes("if: steps.deployment.outcome == 'failure'"), "Attempt 2 must run only after attempt 1 fails.");
assert.ok(workflow.includes("if: steps.deployment.outcome == 'failure' && steps.deployment_retry.outcome == 'failure'"), "Attempt 3 must run only after both previous attempts fail.");
assert.ok(workflow.includes("run: sleep 10") && workflow.includes("run: sleep 20"), "Retries must wait 10 then 20 seconds for artifact metadata propagation.");
assert.ok(workflow.includes("url: ${{ steps.deployment.outputs.page_url || steps.deployment_retry.outputs.page_url || steps.deployment_retry2.outputs.page_url }}"), "Environment URL must use the successful attempt's output.");
assert.ok(workflow.includes("uses: actions/upload-pages-artifact@v4") && workflow.includes("path: site"), "The staged site artifact must be uploaded before deployment.");
assert.ok(workflow.includes("run: npm run validate"), "The full application validation must remain before artifact upload.");
console.log("OK — GitHub Pages artifact-metadata retry is bounded (3 attempts, 10/20s waits), gated on failures, output fallback and validation preserved.");
