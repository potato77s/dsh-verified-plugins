#!/usr/bin/env node
/**
 * Translate comments in source files using LLM
 */

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'fs';
import { join, extname } from 'path';

async function translateWithLLM(text) {
  const prompt = `Translate the following Chinese/English mixed comments to pure English. Keep code identifiers, variable names, function names, technical terms (like BM25, IDF, cosine, vector, rerank, trigger, hint, insight, session, token, budget, gate, threshold, coverage, overlap, dedup, fingerprint, anchor, proxy, subagent, pre-step, post-step, waterfall, delta, cursor, shard, pipeline, engine, config, schema, profile, corpus, query, match, hit, false positive, true positive, precision, recall, kappa, scale-invariant, zero-shot, few-shot, fine-tune, inference, encoding, decoding, tokenizer, embedding, semantic, lexical, hybrid, deterministic, stochastic, monotonic, idempotent, orthogonal, invariant, fallback, degrade, rollback, commit, transaction, snapshot, checkpoint, garbage collection, memory leak, race condition, deadlock, starvation, livelock, throughput, latency, bottleneck, contention, lock, mutex, semaphore, channel, goroutine, coroutine, async, await, promise, future, callback, event loop, reactor, proactor, epoll, kqueue, IOCP, completion port, overlapped, I/O, blocking, non-blocking, synchronous, asynchronous, parallel, concurrent, distributed, cluster, shard, replica, consensus, raft, paxos, leader, follower, candidate, term, log, index, commit, apply, snapshot, membership, configuration, joint consensus, quorum, majority, minority, split brain, network partition, Byzantine fault, crash fault, omission fault, timing fault, fail-stop, fail-silent, fail-arbitrary, authenticated, unauthenticated, signed, unsigned, encrypted, plaintext, ciphertext, hash, digest, MAC, HMAC, signature, certificate, CA, PKI, TLS, SSL, DTLS, QUIC, HTTP, HTTPS, WebSocket, gRPC, protobuf, JSON, XML, YAML, TOML, INI, CSV, TSV, SQL, NoSQL, ACID, BASE, CAP, eventual consistency, strong consistency, linearizability, sequential consistency, causal consistency, read-your-writes, monotonic reads, monotonic writes, write-follows-reads, session guarantees, sticky sessions, session affinity, load balancing, round robin, least connections, IP hash, consistent hashing, ketama, rendezvous hashing, jump consistent hash, magma, ring, virtual node, replication factor, quorum read, quorum write, hinted handoff, read repair, anti-entropy, merkle tree, bloom filter, gossip, failure detector, phi accrual, SWIM, Serf, Consul, etcd, Zookeeper, Kafka, RabbitMQ, NATS, Redis, Memcached, Cassandra, MongoDB, PostgreSQL, MySQL, SQLite, RocksDB, LevelDB, LMDB, BoltDB, BadgerDB, TiKV, TiDB, CockroachDB, Spanner, F1, Percolator, Calvin, FaunaDB, DynamoDB, CosmosDB, Bigtable, HBase, Accumulo, Riak, Voldemort, Project Voldemort, Amazon Dynamo, Google Bigtable, Google Spanner, Google F1, Google Percolator, Google Calvin, Google Chubby, Google Borg, Google Omega, Google Kubernetes, Google GKE, Amazon EKS, Azure AKS, Docker, containerd, CRI-O, Podman, Buildah, Skopeo, Kaniko, BuildKit, Buildx, Dockerfile, docker-compose, Kubernetes, k8s, kubectl, helm, kustomize, argo, flux, tekton, jenkins, gitlab ci, github actions, circleci, travisci, appveyor, teamcity, bamboo, drone, concourse, spinnaker, argocd, fluxcd, helmfile, kustomize, kpt, ksonnet, jsonnet, cue, dhall, nix, guix, bazel, buck, please, pants, gradle, maven, ant, make, ninja, cmake, meson, waf, scons, rake, thor, invoke, fabric, paramiko, ansible, saltstack, puppet, chef, cfengine, terraform, pulumi, crossplane, kubevela, kubekey, kubeadm, k3s, k3d, kind, minikube, microk8s, k0s, kubevirt, kubevirt, kubevirt, kubevirt) as-is. Only translate natural language. Return ONLY the translated text, no explanations, no markdown.

Text:
${text}`;

  try {
    const response = await fetch('http://localhost:12304/api/mcp/freellm-api/ask_freellmapi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        model: 'auto',
        temperature: 0.1,
        max_tokens: 8000
      })
    });
    const data = await response.json();
    return data.answer?.trim() || text;
  } catch (e) {
    console.error('LLM translation failed:', e.message);
    return text;
  }
}

function extractComments(content) {
  const comments = [];
  let inBlockComment = false;
  let blockStart = -1;
  let blockLines = [];
  
  const lines = content.split('\n');
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    // Block comments /* ... */
    if (!inBlockComment) {
      const blockStartMatch = line.match(/\/\*\*/);
      if (blockStartMatch) {
        inBlockComment = true;
        blockStart = i;
        blockLines = [line];
        continue;
      }
      const singleBlockMatch = line.match(/\/\*.*\*\//);
      if (singleBlockMatch && !blockStartMatch) {
        // Single line block comment
        const chinese = line.match(/[\u4e00-\u9fff]+/);
        if (chinese) {
          comments.push({ type: 'block', start: i, end: i, lines: [line], original: line });
        }
        continue;
      }
    } else {
      blockLines.push(line);
      if (line.includes('*/')) {
        inBlockComment = false;
        const fullText = blockLines.join('\n');
        const chinese = fullText.match(/[\u4e00-\u9fff]+/);
        if (chinese) {
          comments.push({ type: 'block', start: blockStart, end: i, lines: blockLines, original: fullText });
        }
        blockLines = [];
      }
      continue;
    }
    
    // Line comments //
    if (trimmed.startsWith('//')) {
      const chinese = line.match(/[\u4e00-\u9fff]+/);
      if (chinese) {
        comments.push({ type: 'line', start: i, end: i, lines: [line], original: line });
      }
    }
  }
  
  return comments;
}

async function processFile(filePath) {
  const content = readFileSync(filePath, 'utf-8');
  if (!/[\u4e00-\u9fff]/.test(content)) return false;
  
  const comments = extractComments(content);
  if (comments.length === 0) return false;
  
  console.log(`Processing ${filePath}: ${comments.length} comment blocks`);
  
  let lines = content.split('\n');
  
  // Process in reverse order to maintain line numbers
  for (const comment of comments.reverse()) {
    const translated = await translateWithLLM(comment.original);
    if (translated !== comment.original) {
      if (comment.type === 'block' && comment.start !== comment.end) {
        // Multi-line block comment - replace first line, clear others
        lines[comment.start] = translated;
        for (let i = comment.start + 1; i <= comment.end; i++) {
          lines[i] = '';
        }
      } else {
        lines[comment.start] = translated;
      }
    }
    // Rate limiting
    await new Promise(r => setTimeout(r, 100));
  }
  
  const newContent = lines.join('\n');
  
  if (newContent !== content) {
    writeFileSync(filePath, newContent, 'utf-8');
    console.log(`Updated: ${filePath}`);
    return true;
  }
  return false;
}

function walkDir(dir) {
  let results = [];
  if (!existsSync(dir)) return results;
  
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!['node_modules', '.git', 'test', 'dsh-project-memory-cn-report', 'dsh-project-memory-locale-report'].includes(entry.name)) {
        results.push(...walkDir(fullPath));
      }
    } else {
      const ext = extname(entry.name).toLowerCase();
      if (['.js', '.ts', '.tsx'].includes(ext)) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

async function main() {
  const rootDir = 'Q:\\DEVIN\\verified-plugins\\dsh-project-memory';
  const targetDirs = ['src', 'skills', 'client', 'scripts'];
  
  let allFiles = [];
  for (const dir of targetDirs) {
    allFiles.push(...walkDir(join(rootDir, dir)));
  }
  
  console.log(`Processing ${allFiles.length} files...`);
  let processed = 0;
  
  for (const file of allFiles) {
    try {
      if (await processFile(file)) processed++;
    } catch (e) {
      console.error(`Error processing ${file}:`, e.message);
    }
  }
  
  console.log(`Processed ${processed} files`);
}

main().catch(console.error);