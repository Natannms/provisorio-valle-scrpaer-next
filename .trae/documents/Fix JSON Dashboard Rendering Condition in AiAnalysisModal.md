I have identified the issue. The current implementation in `AiAnalysisModal.tsx` attempts to render the dashboard layout for Profile Analysis, but the logic `const isProfile = !!data.swot;` might be returning true, yet the component is not properly displaying the elements, or perhaps the JSON parsing is failing silently or the data structure doesn't match exactly what's expected, leading to a fallback or partial render.

Looking at the user's screenshot, it seems the modal is displaying the raw JSON string. This happens when the `isProfile` check fails or when the rendering logic falls through to the default markdown renderer (which just dumps the content if it's not detected as a specific type).

However, looking closer at the provided code in `AiAnalysisModal.tsx`:

```typescript
  // Render Dashboard for Comments Sentiment OR Profile SWOT (if JSON)
  const isJson = content.trim().startsWith("{");
  if (analysisType === "COMMENTS_SENTIMENT" || (isJson && !analysisType)) {
    // ... parsing logic ...
    
    // Determine layout based on data structure
    const isComments = !!data.overview;
    const isProfile = !!data.swot;

    if (isProfile) {
       // ... returns the Dashboard JSX ...
    }
    
    // ...
  }

  // Default / Profile SWOT (Markdown Fallback)
  return (
    // ... Renders pre tag with content ...
  );
```

If `isProfile` is false (e.g., if `data.swot` is undefined), it falls through to the end of the component, which renders the raw content inside a `<pre>` tag. The user's screenshot shows exactly this: a `<pre>` tag containing the JSON string.

This means `!!data.swot` is evaluating to `false`, OR the `analysisType` prop passed to the component is `PROFILE_SWOT` (which is likely, as it's the default for profile jobs), but the condition `if (analysisType === "COMMENTS_SENTIMENT" || (isJson && !analysisType))` evaluates to `false` because `analysisType` IS defined as `PROFILE_SWOT`.

**The Bug:**
The condition `(isJson && !analysisType)` excludes cases where `analysisType` IS provided (e.g. "PROFILE_SWOT") but the content is JSON.

**The Plan:**
1.  Modify the condition to allow JSON rendering even if `analysisType` is set to "PROFILE_SWOT".
    *   Change: `if (analysisType === "COMMENTS_SENTIMENT" || isJson)`
2.  Ensure robust checking for `isProfile` vs `isComments`.

I will apply this fix to `src/components/AiAnalysisModal.tsx`.