---
author: Argha Ray
pubDatetime: 2026-12-28T21:04:05Z
title: "pgBackRest backups: full, differential, incremental, and the restore"
slug: pgbackrest-backups-full-differential-incremental-and-restore
featured: false
draft: false
tags:
  - postgres
  - pgbackrest
  - backup
  - database
description: "A reference note: a pgBackRest setup from the first config file to a point-in-time restore: WAL archiving, the three backup types, retention, and the files each restore reads."
---

At work I built a backup tool around pgBackRest for a large PostgreSQL service. This is a reference note on pgBackRest itself, written from its public documentation: the setup, the three backup types, retention and a point-in-time restore. Nothing in it comes from the system at work, and I have not pasted output from a real run.

pgBackRest copies a PostgreSQL data directory and its WAL files to a repository, and restores from them. The example is a made-up orders database of an online shop: PostgreSQL 16 on one host, with a stanza named `orders`.

## Two config files

A stanza is pgBackRest's name for one PostgreSQL cluster and its backup settings. The pgBackRest config names the repository and the data directory:

```ini
# /etc/pgbackrest/pgbackrest.conf
[global]
repo1-path=/var/lib/pgbackrest
repo1-retention-full=2
start-fast=y

[orders]
pg1-path=/var/lib/postgresql/16/main
```

PostgreSQL hands each finished WAL file to pgBackRest:

```ini
# postgresql.conf
wal_level = replica
archive_mode = on
archive_command = 'pgbackrest --stanza=orders archive-push %p'
```

A change to `archive_mode` needs a PostgreSQL restart. Then create the stanza and run the check:

```
pgbackrest --stanza=orders stanza-create
pgbackrest --stanza=orders check
```

`check` forces a WAL switch and waits for that WAL file to reach the repository. A pass means the archive command works from end to end, so it belongs before the first backup.

## Three backup types

```
pgbackrest --stanza=orders --type=full backup
pgbackrest --stanza=orders --type=diff backup
pgbackrest --stanza=orders --type=incr backup
```

| Type | Copies | A restore reads |
|---|---|---|
| Full | The whole data directory | That backup |
| Differential | Files changed since the last full backup | The full backup and that differential |
| Incremental | Files changed since the last backup of any type | The full backup and each backup in the chain after it |

Incremental is the default type. With no full backup in the repository, pgBackRest runs a full backup and logs a warning that it changed the type.

A common schedule is one full backup on Sunday and a differential on the other days. A restore on Thursday then reads two backups. With daily incrementals the Thursday restore reads five, and one damaged backup in the chain blocks every backup after it.

![Two backup schedules from Sunday to Thursday. With a full backup on Sunday and a differential on each other day, a Thursday restore reads two backups: the full and Thursday's differential. With a full on Sunday and an incremental on each other day, the restore reads all five.](/assets/blog/pgbackrest-backup-types.svg)

`info` lists what the repository holds:

```
pgbackrest --stanza=orders info
```

The backup label shows the type. `20261227-010003F` is a full backup. `20261227-010003F_20261229-010002D` is a differential on that full backup, and a label that ends in `I` is an incremental.

## WAL is half of the backup

pgBackRest copies files while PostgreSQL keeps writing to them, so the copied files are inconsistent on their own. PostgreSQL repairs them at restore time by replaying the WAL from the start of the backup to its end. A backup with a missing WAL file in that range cannot start.

WAL after the backup carries the database forward. With an unbroken WAL archive, a restore can stop at any moment between the end of a backup and the newest archived WAL file. The `info` output prints the archive range as `wal archive min/max`.

`check` on a schedule, or an alert on `pg_stat_archiver.failed_count`, shows a broken archive command before a restore needs the missing files.

## Retention

`repo1-retention-full=2` keeps two full backups. After each successful backup, pgBackRest runs `expire`. It removes the oldest full backup past the limit, the differentials and incrementals that depend on it, and the WAL that only those backups needed.

pgBackRest logs a warning when `repo1-retention-full` is unset, and it keeps every backup. The repository then grows until the disk is full.

`repo1-retention-full-type=time` switches the unit to days. With a value of 14, pgBackRest keeps the full backups needed to restore to any point in the last 14 days.

## Restore the latest state

Stop PostgreSQL. A plain restore needs an empty data directory:

```
pgbackrest --stanza=orders restore
```

`--delta` works on a data directory that still has files:

```
pgbackrest --stanza=orders --delta restore
```

With `--delta`, pgBackRest compares each file with the backup by checksum, copies the files that differ and removes the files that are not in the backup. On a large database with few changed files, this is the faster option.

The restore writes a `restore_command` into `postgresql.auto.conf` and creates `recovery.signal`. Start PostgreSQL. It fetches WAL from the repository and replays to the end of the archive.

## Restore to a point in time

Take a made-up case: the `orders` table is dropped at 10:32. The restore goes to one minute before it:

```
pgbackrest --stanza=orders --delta \
  --type=time "--target=2026-12-29 10:31:00+05:30" \
  --target-action=promote restore
```

Since v2.24, pgBackRest picks the newest backup that finished before the target time. With no such backup in the repository it falls back to the latest one, and the recovery cannot reach the target. PostgreSQL replays WAL up to the target and stops. `--target-action=promote` makes it accept writes at that point. The default action is `pause`, which leaves the server read-only until someone calls `pg_wal_replay_resume()`.

![Timeline of a point-in-time restore. A full backup at 01:00 is followed by archived WAL files. The target is 10:31 and DROP TABLE orders ran at 10:32. The restore copies the backup, replays WAL up to the target and promotes. WAL after the target is not replayed.](/assets/blog/pgbackrest-point-in-time.svg)

Write the time zone offset in the target, as the pgBackRest guide asks.

A restore to an earlier point puts the server on a new timeline.

## Options that change the cost

These six change the time, the cost or the load of a backup. I am leaving out Patroni, block incremental backups and the stanza upgrade commands.

| Option | Effect |
|---|---|
| `process-max=4` | Four processes compress and copy in parallel. The backup finishes sooner and uses more CPU and I/O on the database host. |
| `compress-type=zst` | zstd in place of the default gzip. It needs less CPU for a similar size. |
| `repo1-type=s3` | The repository is an S3 bucket. Set `repo1-s3-bucket`, `repo1-s3-endpoint`, `repo1-s3-region` and the two key options. |
| `repo1-cipher-type=aes-256-cbc` | pgBackRest encrypts the repository with the passphrase in `repo1-cipher-pass`. Store the passphrase outside the repository. A restore fails without it. |
| `archive-async=y` | pgBackRest pushes WAL files in parallel and keeps small status files in `spool-path` (default `/var/spool/pgbackrest`). The directory must exist and be writable. |
| `backup-standby=y` | pgBackRest copies most files from a standby, which moves the read load off the primary. The primary must still be reachable. |

A second repository (`repo2-path`, `repo2-type` and so on) holds a second copy. `archive-push` writes WAL to both. A backup goes to one repository, so schedule one `backup --repo=N` for each.

## Test the restore

A backup that `info` lists as complete can still fail to restore: a missing passphrase, a WAL gap, or a target host with less disk than the source. A restore to a spare host, on a schedule, finds these before the day the restore is needed. The time that restore takes is the recovery time for a database of that size. I have no public figure of my own to put here.

## Sources

- [pgBackRest User Guide](https://pgbackrest.org/user-guide.html)
- [pgBackRest Configuration Reference](https://pgbackrest.org/configuration.html)
- [pgBackRest Command Reference](https://pgbackrest.org/command.html)
- [PostgreSQL: Continuous Archiving and Point-in-Time Recovery](https://www.postgresql.org/docs/current/continuous-archiving.html)
