// Demo data for prisma/seed.mts: a bioinformatics showcase. Content only — no database access here.
// Files named in `file` live in prisma/seed-files/ and are uploaded to R2 by the seed.
import type { SYSTEM_ITEM_TYPES } from "../src/lib/constants/item-types";
import { DEMO_USER_EMAIL } from "../src/lib/demo-account";

type SystemTypeName = (typeof SYSTEM_ITEM_TYPES)[number]["name"];

export interface SeedItem {
  type: SystemTypeName;
  title: string;
  description: string;
  content?: string;
  language?: string;
  url?: string;
  // File name in prisma/seed-files/ (file and image items only).
  file?: string;
  tags: string[];
  isFavorite?: boolean;
  isPinned?: boolean;
  lastUsedHoursAgo?: number;
}

export interface SeedCollection {
  name: string;
  description: string;
  isFavorite?: boolean;
  items: SeedItem[];
}

// No password: signing in as demo uses DEMO_ADMIN_PASSWORD (see src/lib/credentials.ts).
export const DEMO_USER = {
  email: DEMO_USER_EMAIL,
  name: "Demo User",
  isPro: true,
};

const qualityControl: SeedCollection = {
  name: "NGS Quality Control",
  description: "Read QC, adapter trimming and summary reports for Illumina data",
  isFavorite: true,
  items: [
    {
      type: "command",
      title: "FastQC + MultiQC report",
      description: "Run FastQC on every FASTQ file and merge the results into one MultiQC report",
      language: "bash",
      tags: ["qc", "fastqc", "multiqc"],
      isPinned: true,
      isFavorite: true,
      lastUsedHoursAgo: 1,
      content: `mkdir -p qc/fastqc
fastqc -t 4 -o qc/fastqc data/*.fastq.gz
multiqc qc/ -o qc/multiqc`,
    },
    {
      type: "command",
      title: "Trim adapters and low-quality bases with fastp",
      description: "Paired-end trimming with adapter auto-detection, Q20 filtering and HTML/JSON reports",
      language: "bash",
      tags: ["qc", "fastp", "trimming"],
      lastUsedHoursAgo: 5,
      content: `fastp \\
  -i data/sample01_R1.fastq.gz -I data/sample01_R2.fastq.gz \\
  -o trimmed/sample01_R1.fastq.gz -O trimmed/sample01_R2.fastq.gz \\
  --detect_adapter_for_pe \\
  --qualified_quality_phred 20 \\
  --length_required 36 \\
  --thread 4 \\
  --html qc/sample01.fastp.html \\
  --json qc/sample01.fastp.json`,
    },
    {
      type: "command",
      title: "Read statistics with seqkit",
      description: "Read counts, length distribution, N50 and Q30 for all FASTQ files as a TSV table",
      language: "bash",
      tags: ["qc", "seqkit"],
      lastUsedHoursAgo: 30,
      content: `seqkit stats -a -T -j 4 data/*.fastq.gz > qc/read_stats.tsv`,
    },
    {
      type: "snippet",
      title: "Per-read mean quality with Biopython",
      description: "Parse a FASTQ file and report reads whose mean Phred score is below a threshold",
      language: "python",
      tags: ["biopython", "fastq", "qc"],
      content: `from statistics import mean

from Bio import SeqIO

MIN_MEAN_QUALITY = 25

total = low = 0
for record in SeqIO.parse("sample_R1.fastq", "fastq"):
    total += 1
    qualities = record.letter_annotations["phred_quality"]
    if mean(qualities) < MIN_MEAN_QUALITY:
        low += 1
        print(f"{record.id}\\tmean Q={mean(qualities):.1f}")

print(f"{low}/{total} reads below Q{MIN_MEAN_QUALITY}")`,
    },
    {
      type: "note",
      title: "QC thresholds cheat sheet",
      description: "Rules of thumb for reading FastQC and fastp output on short-read data",
      tags: ["qc", "cheat-sheet"],
      isFavorite: true,
      lastUsedHoursAgo: 52,
      content: `# QC thresholds cheat sheet

Rules of thumb for **Illumina short reads**. Always compare against other samples from the same run.

| Metric | Looks fine | Investigate |
| --- | --- | --- |
| Per-base quality (median) | ≥ Q30 for most of the read | drops below Q20 before the last ~10 bases |
| Adapter content | < 5% | rising curve towards the 3' end |
| Duplication | < 20% (WGS) | > 50% outside amplicon/RNA-seq |
| GC content | single peak near the genome's GC% | second peak (contamination) |
| Reads kept after fastp | > 90% | < 80% |

## Notes

- RNA-seq and amplicon data **always** fail "Sequence Duplication Levels"; that's expected.
- "Per base sequence content" warnings in the first ~10 bases are normal for random-hexamer libraries.
- Trim adapters before alignment, but don't hard-trim quality aggressively for variant calling; the aligner soft-clips.`,
    },
    {
      type: "file",
      title: "Example reads (FASTQ)",
      description: "12 synthetic 100 bp reads in FASTQ format (Phred+33), sampled from the demo reference",
      file: "sample_R1.fastq",
      tags: ["fastq", "example-data"],
      lastUsedHoursAgo: 8,
    },
    {
      type: "link",
      title: "FastQC",
      description: "Babraham Institute's quality control tool for high-throughput sequence data",
      url: "https://www.bioinformatics.babraham.ac.uk/projects/fastqc/",
      tags: ["qc", "fastqc", "docs"],
    },
    {
      type: "link",
      title: "fastp on GitHub",
      description: "All-in-one FASTQ preprocessor: options, adapter trimming and report format",
      url: "https://github.com/OpenGene/fastp",
      tags: ["fastp", "docs"],
    },
    {
      type: "link",
      title: "MultiQC",
      description: "Aggregate results from many bioinformatics tools into a single report",
      url: "https://multiqc.info",
      tags: ["multiqc", "docs"],
    },
  ],
};

const variantCalling: SeedCollection = {
  name: "Alignment & Variant Calling",
  description: "From trimmed reads to filtered, on-target variant calls",
  isFavorite: true,
  items: [
    {
      type: "command",
      title: "Index the reference genome",
      description: "Build the BWA index and the samtools FASTA index (.fai) once per reference",
      language: "bash",
      tags: ["bwa", "samtools", "reference"],
      content: `bwa index reference.fasta
samtools faidx reference.fasta`,
    },
    {
      type: "command",
      title: "Align paired-end reads with bwa mem",
      description: "Align with a read group and pipe straight into a coordinate-sorted, indexed BAM",
      language: "bash",
      tags: ["bwa", "samtools", "alignment"],
      isPinned: true,
      isFavorite: true,
      lastUsedHoursAgo: 3,
      content: `bwa mem -t 8 \\
  -R '@RG\\tID:sample01\\tSM:sample01\\tPL:ILLUMINA' \\
  reference.fasta \\
  trimmed/sample01_R1.fastq.gz trimmed/sample01_R2.fastq.gz \\
  | samtools sort -@ 4 -o aligned/sample01.sorted.bam -

samtools index aligned/sample01.sorted.bam`,
    },
    {
      type: "command",
      title: "Alignment QC with samtools",
      description: "Mapping rate, reads per contig and per-position depth over the capture targets",
      language: "bash",
      tags: ["samtools", "qc", "alignment"],
      lastUsedHoursAgo: 6,
      content: `samtools flagstat aligned/sample01.sorted.bam > qc/sample01.flagstat.txt
samtools idxstats aligned/sample01.sorted.bam > qc/sample01.idxstats.tsv
samtools depth -a -b targets.bed aligned/sample01.sorted.bam > qc/sample01.depth.tsv`,
    },
    {
      type: "command",
      title: "Call variants with bcftools",
      description: "Pile up reads and call SNVs/indels (multiallelic caller, variant sites only)",
      language: "bash",
      tags: ["bcftools", "variant-calling"],
      isFavorite: true,
      lastUsedHoursAgo: 4,
      content: `bcftools mpileup -Ou -f reference.fasta -a FORMAT/AD,FORMAT/DP aligned/sample01.sorted.bam \\
  | bcftools call -mv -Oz -o calls/sample01.vcf.gz

bcftools index -t calls/sample01.vcf.gz`,
    },
    {
      type: "command",
      title: "Filter and summarise variant calls",
      description: "Soft-filter low-quality or low-depth calls and write bcftools stats for MultiQC",
      language: "bash",
      tags: ["bcftools", "variant-calling", "qc"],
      lastUsedHoursAgo: 26,
      content: `bcftools filter -s LowQual -e 'QUAL<20 || INFO/DP<10' \\
  -Oz -o calls/sample01.filtered.vcf.gz calls/sample01.vcf.gz
bcftools index -t calls/sample01.filtered.vcf.gz

bcftools stats calls/sample01.filtered.vcf.gz > qc/sample01.bcftools-stats.txt`,
    },
    {
      type: "command",
      title: "Keep on-target variants with bedtools",
      description: "Report variants overlapping the capture targets (use -v for off-target calls)",
      language: "bash",
      tags: ["bedtools", "variant-calling"],
      content: `bedtools intersect -header -u \\
  -a calls/sample01.filtered.vcf.gz \\
  -b targets.bed \\
  > calls/sample01.on_target.vcf`,
    },
    {
      type: "image",
      title: "NGS pipeline diagram",
      description: "Overview of the short-read pipeline: fastp → bwa mem → samtools → bcftools, with QC",
      file: "ngs-pipeline.svg",
      tags: ["pipeline", "diagram"],
      isPinned: true,
      lastUsedHoursAgo: 10,
    },
    {
      type: "file",
      title: "Demo reference genome (FASTA)",
      description: "Two small synthetic contigs (chrDemo1, chrDemo2) used by every example in this workspace",
      file: "reference.fasta",
      tags: ["fasta", "reference", "example-data"],
    },
    {
      type: "file",
      title: "Example variant calls (VCF)",
      description: "VCF 4.2 with six SNVs on the demo reference, one soft-filtered as LowQual",
      file: "variants.vcf",
      tags: ["vcf", "example-data"],
      lastUsedHoursAgo: 12,
    },
    {
      type: "file",
      title: "Capture targets (BED)",
      description: "Five target regions on the demo contigs, 0-based half-open coordinates",
      file: "targets.bed",
      tags: ["bed", "example-data"],
    },
    {
      type: "link",
      title: "samtools manual",
      description: "Reference for every samtools subcommand (sort, index, flagstat, depth, …)",
      url: "https://www.htslib.org/doc/samtools.html",
      tags: ["samtools", "docs"],
    },
    {
      type: "link",
      title: "bcftools manual",
      description: "mpileup, call, filter, view and stats options in one page",
      url: "https://samtools.github.io/bcftools/bcftools.html",
      tags: ["bcftools", "docs"],
    },
    {
      type: "link",
      title: "bedtools documentation",
      description: "Interval arithmetic on BED/VCF/BAM: intersect, merge, coverage and more",
      url: "https://bedtools.readthedocs.io/en/latest/",
      tags: ["bedtools", "docs"],
    },
  ],
};

const pythonGenomics: SeedCollection = {
  name: "Python for Genomics",
  description: "Biopython, pysam, pandas and matplotlib recipes for sequencing data",
  items: [
    {
      type: "snippet",
      title: "Count high-quality reads in a region with pysam",
      description: "Count primary, non-duplicate reads above a mapping-quality cutoff in each BED target",
      language: "python",
      tags: ["pysam", "bam", "coverage"],
      isPinned: true,
      lastUsedHoursAgo: 2,
      content: `import pysam

MIN_MAPQ = 20


def is_good(read: pysam.AlignedSegment) -> bool:
    return not (
        read.is_unmapped
        or read.is_secondary
        or read.is_supplementary
        or read.is_duplicate
        or read.mapping_quality < MIN_MAPQ
    )


with pysam.AlignmentFile("sample01.sorted.bam", "rb") as bam, open("targets.bed") as bed:
    for line in bed:
        if line.startswith(("track", "#")):
            continue
        chrom, start, end, name = line.split("\\t")[:4]
        count = sum(1 for read in bam.fetch(chrom, int(start), int(end)) if is_good(read))
        print(f"{name}\\t{chrom}:{start}-{end}\\t{count}")`,
    },
    {
      type: "snippet",
      title: "Load a VCF into a pandas DataFrame",
      description: "Read variant records with pysam.VariantFile into a tidy table for filtering and plotting",
      language: "python",
      tags: ["pysam", "pandas", "vcf"],
      isFavorite: true,
      lastUsedHoursAgo: 7,
      content: `import pandas as pd
import pysam

rows = []
with pysam.VariantFile("variants.vcf") as vcf:
    sample = list(vcf.header.samples)[0]
    for rec in vcf:
        gt = rec.samples[sample]["GT"]
        rows.append(
            {
                "chrom": rec.chrom,
                "pos": rec.pos,
                "ref": rec.ref,
                "alt": ",".join(rec.alts or ()),
                "qual": rec.qual,
                "filter": ";".join(rec.filter.keys()) or ".",
                "depth": rec.info.get("DP"),
                "genotype": "/".join("." if a is None else str(a) for a in gt),
            }
        )

df = pd.DataFrame(rows)
passing = df[df["filter"] == "PASS"]
print(passing.groupby("chrom").size())`,
    },
    {
      type: "snippet",
      title: "Plot read depth from samtools depth",
      description: "Line plot of per-position depth with the mean marked, saved as SVG",
      language: "python",
      tags: ["pandas", "matplotlib", "coverage"],
      lastUsedHoursAgo: 20,
      content: `import matplotlib.pyplot as plt
import pandas as pd

depth = pd.read_csv(
    "sample01.depth.tsv", sep="\\t", header=None, names=["chrom", "pos", "depth"]
)
contig = depth[depth["chrom"] == "chrDemo1"]

fig, ax = plt.subplots(figsize=(10, 4))
ax.fill_between(contig["pos"], contig["depth"], alpha=0.3)
ax.plot(contig["pos"], contig["depth"], linewidth=1)
ax.axhline(contig["depth"].mean(), linestyle="--", color="grey", label="mean depth")
ax.set(xlabel="Position (bp)", ylabel="Depth (reads)", title="Read depth across chrDemo1")
ax.legend()
fig.tight_layout()
fig.savefig("coverage-plot.svg")`,
    },
    {
      type: "snippet",
      title: "GC content and length per contig",
      description: "Summarise a FASTA file with Biopython's SeqIO and gc_fraction",
      language: "python",
      tags: ["biopython", "fasta"],
      content: `from Bio import SeqIO
from Bio.SeqUtils import gc_fraction

for record in SeqIO.parse("reference.fasta", "fasta"):
    print(f"{record.id}\\t{len(record.seq)} bp\\tGC={gc_fraction(record.seq):.1%}")`,
    },
    {
      type: "image",
      title: "Coverage plot (chrDemo1)",
      description: "Read depth across the demo contig with capture targets shaded and variant positions marked",
      file: "coverage-plot.svg",
      tags: ["coverage", "plot"],
      isFavorite: true,
      lastUsedHoursAgo: 9,
    },
    {
      type: "link",
      title: "Biopython Tutorial and Cookbook",
      description: "The official guide to Seq, SeqIO, alignments and more",
      url: "https://biopython.org/wiki/Documentation",
      tags: ["biopython", "docs"],
    },
    {
      type: "link",
      title: "pysam documentation",
      description: "Python wrapper around htslib for reading and writing SAM/BAM/CRAM/VCF/BCF",
      url: "https://pysam.readthedocs.io/en/latest/",
      tags: ["pysam", "docs"],
    },
  ],
};

const prompts: SeedCollection = {
  name: "Bioinformatics Prompts",
  description: "Reusable AI prompts for analysis review, interpretation and write-ups",
  items: [
    {
      type: "prompt",
      title: "Review my variant calling pipeline",
      description: "Ask for a step-by-step review of a pipeline's commands and parameters",
      tags: ["pipeline", "review"],
      isFavorite: true,
      lastUsedHoursAgo: 14,
      content: `You are an experienced bioinformatician reviewing a germline short-read variant calling pipeline.

For the commands below:

1. Explain what each step does and what file it produces.
2. Flag **missing steps** (e.g. read groups, duplicate marking, indexing) and say why they matter.
3. Point out parameters that look wrong for **{{sequencing type}}** data at about **{{coverage}}x** coverage.
4. Suggest concrete fixes as corrected commands.

Keep tool choices the same unless something is clearly wrong.

\`\`\`bash
{{pipeline commands}}
\`\`\``,
    },
    {
      type: "prompt",
      title: "Interpret a FastQC / MultiQC report",
      description: "Turn QC module results into a short list of real problems and next steps",
      tags: ["qc", "interpretation"],
      content: `Here are the FastQC module statuses and key numbers for my samples (library type: **{{library type}}**).

{{paste MultiQC general stats or FastQC summary}}

- Which warnings are expected for this library type and can be ignored?
- Which ones indicate a real problem, and in which samples?
- What should I do before alignment (trimming, filtering, re-sequencing)?

Answer as a short table followed by a prioritised to-do list.`,
    },
    {
      type: "prompt",
      title: "Explain a variant in plain language",
      description: "Summarise a VCF record for a non-specialist audience without over-claiming",
      tags: ["vcf", "interpretation"],
      lastUsedHoursAgo: 40,
      content: `Explain this VCF record to a biologist who is new to sequencing data:

\`\`\`
{{VCF header lines for INFO/FORMAT fields}}
{{VCF record}}
\`\`\`

Cover: what the REF/ALT change is, what the genotype means, how much evidence supports it (QUAL, depth, allele depth) and whether it passed filters.

Do **not** guess clinical significance or gene effects; say which annotation (e.g. VEP, ClinVar) would be needed instead.`,
    },
    {
      type: "prompt",
      title: "Write a methods section",
      description: "Draft a reproducible methods paragraph from the commands and tool versions",
      tags: ["writing", "methods"],
      content: `Write the bioinformatics methods section for a paper from the information below.

- Tools and versions: {{tool versions, e.g. from mamba list}}
- Commands: {{commands or pipeline config}}
- Reference genome: {{reference and source}}

Requirements:
- Past tense, one or two paragraphs, journal style.
- Mention every tool with its version and every non-default parameter.
- Don't invent steps, thresholds or versions that aren't in the input; list anything missing at the end as questions.`,
    },
  ],
};

const labNotebook: SeedCollection = {
  name: "Lab Notebook",
  description: "Environment setup, conventions and references that every project needs",
  items: [
    {
      type: "command",
      title: "Create the NGS conda environment with mamba",
      description: "One environment with the command-line tools and Python libraries used in this workspace",
      language: "bash",
      tags: ["mamba", "environment", "setup"],
      lastUsedHoursAgo: 72,
      content: `mamba create -n ngs -c conda-forge -c bioconda \\
  fastqc multiqc fastp seqkit bwa samtools bcftools bedtools \\
  python=3.12 biopython pysam pandas matplotlib

mamba activate ngs`,
    },
    {
      type: "snippet",
      title: "environment.yml for the NGS pipeline",
      description: "The same environment as a file, for version control and mamba env create -f",
      language: "yaml",
      tags: ["mamba", "environment", "setup"],
      content: `name: ngs
channels:
  - conda-forge
  - bioconda
dependencies:
  - fastqc
  - multiqc
  - fastp
  - seqkit
  - bwa
  - samtools
  - bcftools
  - bedtools
  - python=3.12
  - biopython
  - pysam
  - pandas
  - matplotlib`,
    },
    {
      type: "note",
      title: "Coordinate systems: BED vs VCF vs SAM",
      description: "Which formats are 0-based or 1-based, and how to convert without off-by-one errors",
      tags: ["formats", "cheat-sheet"],
      isPinned: true,
      isFavorite: true,
      lastUsedHoursAgo: 18,
      content: `# Coordinate systems

| Format | Start | End | Example: first 10 bases of chr1 |
| --- | --- | --- | --- |
| BED | 0-based | exclusive | \`chr1  0  10\` |
| VCF (POS) | 1-based | — | \`chr1  1\` … \`chr1  10\` |
| SAM (POS) | 1-based | inclusive | \`POS=1\` |
| samtools region | 1-based | inclusive | \`chr1:1-10\` |
| pysam fetch() | 0-based | exclusive | \`fetch("chr1", 0, 10)\` |

## Converting

- BED → region string: \`chrom:(start + 1)-end\`
- VCF POS → BED: \`start = POS - 1\`, \`end = POS - 1 + len(REF)\`
- pysam's \`rec.pos\` on a VCF record is **1-based**, but \`rec.start\` is 0-based.

> Tip: test conversions on a 1 bp feature; that's where off-by-one errors show up.`,
    },
    {
      type: "note",
      title: "Project folder layout",
      description: "The directory structure every analysis in this notebook follows",
      tags: ["conventions", "setup"],
      content: `# Project folder layout

\`\`\`
project/
├── data/          # raw FASTQ, read-only (chmod -w)
├── reference/     # reference.fasta + bwa/samtools indexes
├── trimmed/       # fastp output
├── aligned/       # sorted, indexed BAMs
├── calls/         # VCFs (raw, filtered, on-target)
├── qc/            # fastqc, fastp, flagstat, bcftools stats, multiqc
├── scripts/       # Python helpers
└── environment.yml
\`\`\`

- Never edit files in \`data/\`; every other folder can be regenerated.
- One sample name everywhere (FASTQ prefix, read group SM, VCF sample column).
- Commit \`environment.yml\` and the commands, not the outputs.`,
    },
    {
      type: "note",
      title: "Reading samtools flagstat",
      description: "Which flagstat lines matter and what healthy numbers look like",
      tags: ["samtools", "qc", "cheat-sheet"],
      lastUsedHoursAgo: 96,
      content: `# Reading samtools flagstat

- **primary mapped %**: for a matching reference, expect > 95%. Much lower means contamination, the wrong reference, or untrimmed adapters.
- **properly paired %**: pairs on the same contig with the expected orientation and insert size; usually > 90%.
- **singletons**: one mate mapped, the other not. A few percent is normal.
- **with mate mapped to a different chr**: high values (with MAPQ ≥ 5) can mean structural variants or a fragmented reference.
- **duplicates**: always 0 unless duplicates were marked first (samtools markdup).

Compare samples side by side in MultiQC instead of reading files one by one.`,
    },
    {
      type: "link",
      title: "Bioconda",
      description: "Conda channel with thousands of bioinformatics packages",
      url: "https://bioconda.github.io",
      tags: ["mamba", "setup", "docs"],
    },
    {
      type: "link",
      title: "VCF 4.2 specification",
      description: "The official Variant Call Format spec from the hts-specs project",
      url: "https://samtools.github.io/hts-specs/VCFv4.2.pdf",
      tags: ["vcf", "formats", "docs"],
    },
    {
      type: "link",
      title: "UCSC file format FAQ",
      description: "Definitions of BED, bigWig, GFF/GTF, PSL and other genome browser formats",
      url: "https://genome.ucsc.edu/FAQ/FAQformat.html",
      tags: ["formats", "bed", "docs"],
    },
    {
      type: "link",
      title: "seqkit documentation",
      description: "Usage for every seqkit subcommand: stats, grep, seq, subseq, …",
      url: "https://bioinf.shenwei.me/seqkit/usage/",
      tags: ["seqkit", "docs"],
    },
  ],
};

export const SEED_COLLECTIONS: SeedCollection[] = [
  qualityControl,
  variantCalling,
  pythonGenomics,
  prompts,
  labNotebook,
];
