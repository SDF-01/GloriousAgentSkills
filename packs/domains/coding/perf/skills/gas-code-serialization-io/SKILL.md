---
name: gas-code-serialization-io
description: Use for /gas-code-serialization-io. Use when a profile shows time in parse, encode, copy, or syscall around bytes, and the format is still a choice.
---

# Serialization and I/O layout

The fastest parse is the one you do not do. A format that matches the in-memory layout, a buffer you fill once, and fewer syscalls beat a more clever tokenizer. Measure bytes and copies before you swap formats. A schema change is a compatibility change. Say who else reads the bytes.

## Measure first

1. Count bytes in and out, copies per object, and time in encode, decode, and the syscall.
2. Separate a CPU-bound parser from a syscall-bound writer (`gas-code-cpu-profiling`, `gas-code-async-io`). The fixes differ.
3. Note the access pattern: sequential scan, random field, or whole-object. The format has to match it.
4. Change one layer: buffering, schema, or API. Re-measure bytes, copies, and time. Check that an old reader still fails closed or still reads, whichever you promised.

## Techniques

- **Buffer the syscall.** A write per field is the bug. Fill a buffer and write it. `FILE` buffering, `BufWriter`, and `BufferedOutputStream` exist for this.
- **Columnar when you scan a column.** Arrow, Parquet, or a struct-of-arrays on disk reads the column you touch. A row format reads every column to reach one.
- **Zero-copy when the layout is stable.** FlatBuffers and Cap'n Proto let you read fields from the buffer. You pay for that with a schema and an alignment rule. Do not wrap every field in a freshly allocated string.
- **Schema with a version.** Protobuf, Avro, or a versioned header. Additive fields and an explicit unknown-field policy. A silent reinterpretation of old bytes is data loss.
- **Binary for machines, text for people.** JSON at a boundary a human debugs is fine. JSON in the inner loop of a numeric kernel is a profile you already paid for.
- **Avoid the intermediate string.** Parse a number from the buffer. Do not allocate a substring to hand to a general parser unless that parser is not on the profile.

## Worked pass

```bash
perf record -g -- ./export
perf report
# bytes actually written
strace -c -e write ./export
```

A stack in `write` with a million calls and a 12-byte average is buffering. A stack in a JSON library with few syscalls is the format or the allocator. Fix the one the profile names.

## Pitfalls

- Zero-copy of a buffer the next request overwrites. The reader holds dangling interior pointers.
- A new schema with no compatibility test against last month's files.
- Compressing a tiny payload. The codec costs more than the bytes.
- Reading a whole file to extract one field, then blaming the disk.
- A text format whose locale changes the decimal point. Pin the format.

## Pair with

`gas-code-async-io`, `gas-code-allocation-reduction`, `gas-code-cpu-profiling`

## Checklist

- [ ] Bytes, copies, and encode or decode time are recorded
- [ ] Syscall-bound and CPU-bound are distinguished
- [ ] The access pattern matches the format
- [ ] A compatibility rule for old bytes is stated and tested
- [ ] The same measurement is repeated after one change

## Sources

- [Protocol Buffers encoding](https://protobuf.dev/programming-guides/encoding/). Wire format, field numbers, and why unknown fields exist.
- [Cap'n Proto encoding](https://capnproto.org/encoding.html). A zero-copy layout and the alignment rules that come with it.
- [Apache Arrow columnar format](https://arrow.apache.org/docs/format/Columnar.html). Why a column scan should not read every field.
- [FlatBuffers](https://flatbuffers.dev/flatbuffers_guide_tutorial.html). Reading structured data without a decode into heap objects.
