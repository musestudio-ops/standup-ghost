import React, { useEffect, useState } from "react";
import ForgeReconciler, {
  Box,
  Button,
  Heading,
  Inline,
  Lozenge,
  SectionMessage,
  Spinner,
  Stack,
  Text,
} from "@forge/react";
import { invoke } from "@forge/bridge";

function Stat({ label, value, appearance }) {
  return (
    <Box padding="space.100">
      <Stack space="space.050" alignInline="center">
        <Heading as="h2">{String(value)}</Heading>
        <Lozenge appearance={appearance}>{label}</Lozenge>
      </Stack>
    </Box>
  );
}

function IssueRow({ issue, suffix }) {
  return (
    <Text>
      {issue.key}: {issue.summary} [{issue.status}] — {issue.assignee}
      {suffix ? ` · ${suffix}` : ""}
    </Text>
  );
}

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await invoke("getDigest", { hoursBack: 24, staleDays: 3 }));
    } catch (e) {
      setError(String(e?.message || e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <Stack space="space.200" alignInline="center">
        <Spinner size="large" />
        <Text>The ghost is reading your boards…</Text>
      </Stack>
    );
  }

  if (error) {
    return (
      <SectionMessage appearance="error" title="Standup Ghost could not load">
        <Text>{error}</Text>
        <Button appearance="primary" onClick={load}>
          Try again
        </Button>
      </SectionMessage>
    );
  }

  const { counts, stale, byAssignee, snapshotSavedAt } = data;
  const people = Object.entries(byAssignee || {});

  return (
    <Stack space="space.300">
      <Stack space="space.100">
        <Heading as="h1">👻 Standup Ghost</Heading>
        <Text>
          Today's standup, drafted from real Jira activity. Ask the Standup Ghost agent in Rovo
          for a spoken version, or connect the MCP tools to your own AI client.
        </Text>
        {snapshotSavedAt ? (
          <Text>Overnight snapshot saved {new Date(snapshotSavedAt).toLocaleString()}.</Text>
        ) : null}
      </Stack>

      <Inline space="space.200">
        <Stat label="Done (24h)" value={counts.doneRecently} appearance="success" />
        <Stat label="In progress" value={counts.inProgress} appearance="inprogress" />
        <Stat label="Blocked" value={counts.blocked} appearance="removed" />
        <Stat label="Stale" value={counts.stale} appearance="moved" />
      </Inline>

      <Stack space="space.150">
        <Heading as="h2">By person</Heading>
        {people.length === 0 ? (
          <Text>No activity in the last 24 hours.</Text>
        ) : (
          people.map(([person, issues]) => (
            <Stack key={person} space="space.050">
              <Heading as="h3">{person}</Heading>
              {issues.map((i) => (
                <IssueRow key={i.key} issue={i} />
              ))}
            </Stack>
          ))
        )}
      </Stack>

      <Stack space="space.150">
        <Heading as="h2">Needs a nudge</Heading>
        {stale.length === 0 ? (
          <Text>Nothing stale. The ghost approves.</Text>
        ) : (
          stale.map((s) => (
            <IssueRow key={s.key} issue={s} suffix={`untouched for ${s.staleDays}d`} />
          ))
        )}
      </Stack>

      <Button appearance="primary" onClick={load}>
        Refresh digest
      </Button>
    </Stack>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
