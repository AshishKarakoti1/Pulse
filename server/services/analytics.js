import PageView from "../models/PageView.js";

const dayMs = 86_400_000;

export async function getActiveVisitors(websiteId, now = new Date()) {
  const cutoff = new Date(now.getTime() - 5 * 60_000);
  const [result] = await PageView.aggregate([
    { $match: { websiteId, timestamp: { $gt: cutoff, $lte: now } } },
    { $group: { _id: "$visitorId" } },
    { $count: "visitors" },
  ]);

  return result?.visitors ?? 0;
}

export async function getTrafficReport(websiteId, { startAt, endAt, compare, earliest }) {
  // Shift by whole UTC days so a partial final day keeps the same cutoff.
  const length = Math.floor((endAt - startAt) / dayMs) + 1;
  const shift = length * dayMs;
  const priorStart = new Date(startAt.getTime() - shift);
  const priorEnd = new Date(endAt.getTime() - shift);
  const includePrevious = compare && priorStart >= earliest;

  // Separate intervals exclude the unused hours of the prior final day.
  const selectedPeriod = { timestamp: { $gte: startAt, $lte: endAt } };
  const periods = [selectedPeriod];
  if (includePrevious) {
    periods.push({ timestamp: { $gte: priorStart, $lte: priorEnd } });
  }

  function technologyRanking(field) {
    const label = { $trim: { input: { $ifNull: [field, ""] } } };
    return [
      { $match: selectedPeriod },
      ...rankBy({ $cond: [{ $eq: [label, ""] }, "Unknown", label] }),
    ];
  }

  const [{ rows, pages, sources, devices, browsers, systems }] = await PageView.aggregate([
    { $match: { websiteId, $or: periods } },
    {
      $facet: {
        rows: dailyTraffic,
        // Rankings cover only the selected period, even with Compare enabled.
        devices: technologyRanking("$device"),
        browsers: technologyRanking("$browser"),
        systems: technologyRanking("$os"),
        pages: [
          { $match: selectedPeriod },
          ...rankBy("$path"),
        ],
        sources: [
          { $match: { ...selectedPeriod, isEntry: true } },
          ...rankBy({ $ifNull: ["$referrer", "Direct / unknown"] }),
        ],
      },
    },
  ]);

  // MongoDB only returns days with traffic. Walk the UTC range in chart order.
  const byDay = new Map(rows.map(row => [row._id.getTime(), row]));
  const { totals: current, days } = summarizePeriod(byDay, startAt, endAt);
  const technology = { devices, browsers, systems };
  const cutoff = endAt.toISOString().slice(11, 16);
  const report = { cutoff, current, previous: null, days, pages, sources, technology };
  if (!includePrevious) return report;

  const prior = summarizePeriod(byDay, priorStart, priorEnd);
  days.forEach((day, index) => {
    day.previous = prior.days[index];
  });
  report.previous = prior.totals;
  return report;
}

function summarizePeriod(byDay, startAt, endAt) {
  const days = [];
  let visitors = 0;
  let views = 0;

  for (let time = startAt.getTime(); time <= endAt.getTime(); time += dayMs) {
    const row = byDay.get(time);
    const day = {
      date: new Date(time).toISOString().slice(0, 10),
      visitors: row?.visitors ?? 0,
      views: row?.views ?? 0,
      partial: endAt.getTime() < time + dayMs - 1,
    };
    days.push(day);
    visitors += day.visitors;
    views += day.views;
  }

  const totals = { visitors, views, ratio: visitors ? views / visitors : null };
  return { totals, days };
}

const dailyTraffic = [
  // Each visitor contributes once per UTC day, regardless of repeat views.
  {
    $group: {
      _id: {
        day: { $dateTrunc: { date: "$timestamp", unit: "day", timezone: "UTC" } },
        visitor: "$visitorId",
      },
      views: { $sum: 1 },
    },
  },
  {
    $group: {
      _id: "$_id.day",
      visitors: { $sum: 1 },
      views: { $sum: "$views" },
    },
  },
];

function rankBy(label) {
  return [
    { $group: { _id: label, count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $project: { _id: 0, label: "$_id", count: 1 } },
  ];
}
