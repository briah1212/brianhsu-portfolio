/** Two lines of the to-do file behind Docket. */
export function DocketFile() {
  return (
    <div className="flex h-full items-center rounded-[20px] bg-navy px-9 font-mono text-[21px] leading-[2.1] text-white">
      <span>
        - [ ] <span className="text-sun">**You:**</span> Print the conference
        poster.
        <br />- [ ] <span className="text-lake">**Agent:**</span> Replay the
        last ride log.
      </span>
    </div>
  );
}
