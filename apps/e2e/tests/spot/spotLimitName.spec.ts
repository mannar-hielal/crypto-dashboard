import { test } from '../../fixtures';
import { runScenario } from '../../steps/runScenario';
import { spotLimitName } from '@guide/scenarios/spotLimitName';

test(`[14.6.11][14.6.12][14.6.13] ${spotLimitName.title} @full`, async ({
  page,
  seededUser,
  feed,
  hooks,
}) => {
  await runScenario(page, spotLimitName, { user: seededUser, feed, hooks });
});
