import { useFormik } from "formik";
import { FileSearch, FileText } from "lucide-react";
import { useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";

import ErrorState from "@/components/common/ErrorState";
import GoalStatusChip from "@/components/common/GoalStatusChip";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import Skeleton from "@/components/common/Skeleton";
import Spinner from "@/components/common/Spinner";
import StateMessage from "@/components/common/StateMessage";
import StatusChip from "@/components/common/StatusChip";
import TextAreaField from "@/components/common/TextAreaField";
import BackLink from "@/components/manager/BackLink";
import { Button } from "@/components/ui/button";
import {
  ASSESSMENT_STATUS,
  ASSESSMENT_TEXT_MAX_LENGTH,
  MANAGER_MESSAGES,
  MANAGER_REVIEW_MESSAGES,
  managerReviewGoalsPath,
  RATING_LABELS,
  ROUTES,
  SCORE_VALUES,
} from "@/constants";
import { useApiData } from "@/hooks/useApiData";
import { buildManagerReviewSchema } from "@/schemas/manager-review.schema";
import { getActiveCycle } from "@/services/cycle.service";
import { getReviewDetails, submitManagerReview } from "@/services/review-reporting.service";
import { getEvidenceLink } from "@/services/self-assessment.service";
import { getErrorMessage, isNotFoundError } from "@/utils/api.util";
import { formatShortDate } from "@/utils/date.util";

const SELECT_CLASS = "h-12 w-full max-w-72 rounded-band border border-input bg-card px-3.5 text-[15px]";

const getCycleName = async (cycleId) => {
  try {
    const activeCycle = await getActiveCycle();

    if (activeCycle.id !== cycleId) {
      return null;
    }

    return activeCycle.name;
  } catch {
    return null;
  }
};

const loadReview = async (reviewId) => {
  const details = await getReviewDetails(reviewId);
  const cycleName = await getCycleName(details.cycle.id);

  return { ...details, cycleName };
};

const findScore = (ratings, criterionId) => {
  const rating = ratings.find((item) => item.criterionId === criterionId);

  if (!rating) {
    return null;
  }

  return rating.score;
};

const ScoreText = ({ score }) => {
  if (!score) {
    return <span className="text-muted-foreground">{MANAGER_REVIEW_MESSAGES.NOT_RATED}</span>;
  }

  return <span>{MANAGER_REVIEW_MESSAGES.SCORE_TEXT(score, RATING_LABELS[score])}</span>;
};

const ScoresTable = ({ criteria, ratings, scoreTitle }) => {
  return (
    <table className="w-full text-left text-sm">
      <thead className="text-muted-foreground">
        <tr>
          <th className="pb-3 font-medium">{MANAGER_REVIEW_MESSAGES.CRITERION}</th>
          <th className="pb-3 font-medium">{scoreTitle}</th>
        </tr>
      </thead>
      <tbody>
        {criteria.map((criterion) => (
          <tr key={criterion.id} className="border-t">
            <td className="py-3 font-medium text-foreground">{criterion.name}</td>
            <td className="py-3">
              <ScoreText score={findScore(ratings, criterion.id)} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

const TextBlock = ({ title, text }) => {
  return (
    <div className="flex flex-col gap-1">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      <p className="text-sm whitespace-pre-line text-muted-foreground">{text || MANAGER_REVIEW_MESSAGES.NO_ANSWER}</p>
    </div>
  );
};

const EvidenceList = ({ reviewId, files }) => {
  const handleOpen = async (file) => {
    try {
      const url = await getEvidenceLink(reviewId, file.id);
      window.open(url, "_blank", "noopener");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-semibold text-foreground">{MANAGER_REVIEW_MESSAGES.EVIDENCE}</h3>
      {files.length === 0 && <p className="text-sm text-muted-foreground">{MANAGER_REVIEW_MESSAGES.NO_EVIDENCE}</p>}
      {files.map((file) => (
        <button
          key={file.id}
          type="button"
          onClick={() => handleOpen(file)}
          className="flex w-fit items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          <FileText className="size-4" aria-hidden="true" />
          {file.fileName}
        </button>
      ))}
    </div>
  );
};

const SelfAssessmentSection = ({ reviewId, criteria, selfAssessment }) => {
  if (!selfAssessment) {
    return (
      <SectionCard title={MANAGER_REVIEW_MESSAGES.SELF_TITLE}>
        <p className="text-sm text-muted-foreground">{MANAGER_REVIEW_MESSAGES.NO_SELF_ASSESSMENT}</p>
      </SectionCard>
    );
  }

  const isSubmitted = selfAssessment.status === ASSESSMENT_STATUS.SUBMITTED;

  const chip = isSubmitted ? (
    <StatusChip tone="green">{MANAGER_REVIEW_MESSAGES.SELF_SUBMITTED}</StatusChip>
  ) : (
    <StatusChip tone="orange">{MANAGER_REVIEW_MESSAGES.SELF_DRAFT}</StatusChip>
  );

  return (
    <SectionCard title={MANAGER_REVIEW_MESSAGES.SELF_TITLE} action={chip}>
      <div className="flex flex-col gap-6">
        {isSubmitted && (
          <p className="text-sm text-muted-foreground">
            {MANAGER_REVIEW_MESSAGES.SUBMITTED_ON(formatShortDate(selfAssessment.submittedAt))}
          </p>
        )}
        <ScoresTable
          criteria={criteria}
          ratings={selfAssessment.ratings}
          scoreTitle={MANAGER_REVIEW_MESSAGES.EMPLOYEE_SCORE}
        />
        <TextBlock title={MANAGER_REVIEW_MESSAGES.ACHIEVEMENTS} text={selfAssessment.achievements} />
        <TextBlock title={MANAGER_REVIEW_MESSAGES.CHALLENGES} text={selfAssessment.challenges} />
        <EvidenceList reviewId={reviewId} files={selfAssessment.evidenceFiles} />
      </div>
    </SectionCard>
  );
};

const GoalsSection = ({ reviewId, goals }) => {
  const action = (
    <Button asChild variant="outline" className="h-10 rounded-band">
      <Link to={managerReviewGoalsPath(reviewId)}>{MANAGER_REVIEW_MESSAGES.OPEN_GOALS}</Link>
    </Button>
  );

  return (
    <SectionCard title={MANAGER_REVIEW_MESSAGES.GOALS_TITLE} action={action}>
      {goals.length === 0 && <p className="text-sm text-muted-foreground">{MANAGER_REVIEW_MESSAGES.NO_GOALS}</p>}
      <ul className="flex flex-col">
        {goals.map((goal) => {
          const verified = goal.subGoals.filter((subGoal) => subGoal.managerOutcome).length;

          return (
            <li key={goal.id} className="flex flex-wrap items-center justify-between gap-3 border-t py-3 first:border-t-0">
              <div>
                <p className="text-sm font-medium text-foreground">{goal.title}</p>
                <p className="text-sm text-muted-foreground">
                  {MANAGER_MESSAGES.SUB_GOALS_VERIFIED(verified, goal.subGoals.length)}
                </p>
              </div>
              <GoalStatusChip status={goal.status} />
            </li>
          );
        })}
      </ul>
    </SectionCard>
  );
};

const SubmittedReview = ({ criteria, managerReview }) => {
  return (
    <SectionCard title={MANAGER_REVIEW_MESSAGES.REVIEW_TITLE}>
      <div className="flex flex-col gap-6">
        <p className="text-sm text-muted-foreground">
          {MANAGER_REVIEW_MESSAGES.SUBMITTED_ON(formatShortDate(managerReview.submittedAt))}
        </p>
        <ScoresTable criteria={criteria} ratings={managerReview.ratings} scoreTitle={MANAGER_REVIEW_MESSAGES.SCORE} />
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-semibold text-foreground">{MANAGER_REVIEW_MESSAGES.OVERALL_RATING}</h3>
          <p className="text-sm text-muted-foreground">
            <ScoreText score={managerReview.overallRating} />
          </p>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="text-sm font-semibold text-foreground">{MANAGER_REVIEW_MESSAGES.COMMENTS}</h3>
          <p className="text-sm whitespace-pre-line text-muted-foreground">
            {managerReview.comments || MANAGER_REVIEW_MESSAGES.NO_COMMENTS}
          </p>
        </div>
      </div>
    </SectionCard>
  );
};

const ScoreSelect = ({ id, label, value, error, disabled, onChange }) => {
  return (
    <div className="flex flex-col gap-1">
      <select id={id} aria-label={label} value={value} onChange={onChange} disabled={disabled} className={SELECT_CLASS}>
        <option value="">{MANAGER_REVIEW_MESSAGES.CHOOSE_SCORE}</option>
        {SCORE_VALUES.map((score) => (
          <option key={score} value={score}>
            {MANAGER_REVIEW_MESSAGES.SCORE_TEXT(score, RATING_LABELS[score])}
          </option>
        ))}
      </select>
      {error && <p className="text-[13px] font-medium text-destructive">{error}</p>}
    </div>
  );
};

const toInitialValues = (criteria) => {
  const ratings = {};

  criteria.forEach((criterion) => {
    ratings[criterion.id] = "";
  });

  return { ratings, overallRating: "", comments: "" };
};

const toRequestBody = (values) => {
  const ratings = Object.entries(values.ratings).map(([criterionId, score]) => ({
    criterionId,
    score: Number(score),
  }));

  return {
    ratings,
    overallRating: Number(values.overallRating),
    comments: values.comments.trim() || undefined,
  };
};

const ReviewForm = ({ reviewId, criteria, onSubmitted }) => {
  const handleSubmit = async (values) => {
    try {
      await submitManagerReview(reviewId, toRequestBody(values));
      toast.success(MANAGER_REVIEW_MESSAGES.SUBMITTED);
      onSubmitted();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const formik = useFormik({
    initialValues: toInitialValues(criteria),
    validationSchema: buildManagerReviewSchema(criteria),
    onSubmit: handleSubmit,
  });

  const getRatingError = (criterionId) => {
    const touched = formik.touched.ratings && formik.touched.ratings[criterionId];
    const error = formik.errors.ratings && formik.errors.ratings[criterionId];

    if (!touched) {
      return null;
    }

    return error;
  };

  return (
    <SectionCard title={MANAGER_REVIEW_MESSAGES.REVIEW_TITLE}>
      <form noValidate onSubmit={formik.handleSubmit} className="flex flex-col gap-6">
        <table className="w-full text-left text-sm">
          <thead className="text-muted-foreground">
            <tr>
              <th className="pb-3 font-medium">{MANAGER_REVIEW_MESSAGES.CRITERION}</th>
              <th className="pb-3 font-medium">{MANAGER_REVIEW_MESSAGES.SCORE}</th>
            </tr>
          </thead>
          <tbody>
            {criteria.map((criterion) => (
              <tr key={criterion.id} className="border-t">
                <td className="py-3 font-medium text-foreground">{criterion.name}</td>
                <td className="py-3">
                  <ScoreSelect
                    id={`rating-${criterion.id}`}
                    label={MANAGER_REVIEW_MESSAGES.RATING_LABEL(criterion.name)}
                    value={formik.values.ratings[criterion.id]}
                    error={getRatingError(criterion.id)}
                    disabled={formik.isSubmitting}
                    onChange={(event) => formik.setFieldValue(`ratings.${criterion.id}`, event.target.value)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex flex-col gap-2">
          <label htmlFor="overallRating" className="text-[15px] font-semibold text-foreground">
            {MANAGER_REVIEW_MESSAGES.OVERALL_RATING}
          </label>
          <ScoreSelect
            id="overallRating"
            label={MANAGER_REVIEW_MESSAGES.OVERALL_RATING}
            value={formik.values.overallRating}
            error={formik.touched.overallRating && formik.errors.overallRating}
            disabled={formik.isSubmitting}
            onChange={(event) => formik.setFieldValue("overallRating", event.target.value)}
          />
        </div>

        <TextAreaField
          id="comments"
          name="comments"
          label={MANAGER_REVIEW_MESSAGES.COMMENTS}
          hint={MANAGER_REVIEW_MESSAGES.COMMENTS_HINT}
          value={formik.values.comments}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.comments && formik.errors.comments}
          disabled={formik.isSubmitting}
          maxLength={ASSESSMENT_TEXT_MAX_LENGTH}
          counterText={MANAGER_REVIEW_MESSAGES.CHARACTER_COUNT(formik.values.comments.length, ASSESSMENT_TEXT_MAX_LENGTH)}
        />

        <div className="flex justify-end">
          <Button type="submit" disabled={formik.isSubmitting} className="h-10 rounded-band">
            {formik.isSubmitting && <Spinner className="size-4" />}
            {formik.isSubmitting ? MANAGER_REVIEW_MESSAGES.SUBMITTING : MANAGER_REVIEW_MESSAGES.SUBMIT}
          </Button>
        </div>
      </form>
    </SectionCard>
  );
};

const ReviewSkeleton = () => {
  return (
    <div className="mt-8 flex flex-col gap-6">
      <Skeleton className="h-72 rounded-card" />
      <Skeleton className="h-40 rounded-card" />
      <Skeleton className="h-72 rounded-card" />
    </div>
  );
};

const getDescription = (data) => {
  if (!data) {
    return undefined;
  }

  const department = data.employee.department ? data.employee.department.name : null;
  const deadline = formatShortDate(data.cycle.managerReviewDeadline);

  return MANAGER_REVIEW_MESSAGES.HEADER_LINE(department, data.cycleName, deadline);
};

const ManagerReviewPage = () => {
  const { reviewId } = useParams();
  const load = useCallback(() => loadReview(reviewId), [reviewId]);
  const { data, error, isLoading, reload } = useApiData(load);

  const renderBody = () => {
    if (isLoading) {
      return <ReviewSkeleton />;
    }

    if (isNotFoundError(error)) {
      return (
        <StateMessage
          className="mt-8"
          icon={FileSearch}
          title={MANAGER_MESSAGES.REVIEW_NOT_FOUND_TITLE}
          description={MANAGER_MESSAGES.REVIEW_NOT_FOUND_TEXT}
        />
      );
    }

    if (error) {
      return (
        <div className="mt-8">
          <ErrorState error={error} onRetry={reload} />
        </div>
      );
    }

    return (
      <div className="mt-8 flex flex-col gap-6">
        <SelfAssessmentSection reviewId={reviewId} criteria={data.criteria} selfAssessment={data.selfAssessment} />
        <GoalsSection reviewId={reviewId} goals={data.goals} />
        {data.managerReview ? (
          <SubmittedReview criteria={data.criteria} managerReview={data.managerReview} />
        ) : (
          <ReviewForm reviewId={reviewId} criteria={data.criteria} onSubmitted={reload} />
        )}
      </div>
    );
  };

  return (
    <div>
      <BackLink to={ROUTES.MANAGER_REVIEWS}>{MANAGER_MESSAGES.BACK_TO_REVIEWS}</BackLink>
      <PageHeader title={data ? data.employee.fullName : ""} description={getDescription(data)} />
      {renderBody()}
    </div>
  );
};

export default ManagerReviewPage;
