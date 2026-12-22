using System;
using System.Linq;
using System.Web.Services;
using YogyataModel;

namespace Yogyata.Forms
{
	public partial class YogyataFeedBackForm : System.Web.UI.Page
	{
		protected void Page_Load(object sender, EventArgs e)
		{
			if (!Page.IsPostBack)
			{
				GenrateDropDownlist();
			}
		}

		private void GenrateDropDownlist()
		{   
			var context = new YogyataEntities();
			var query = from m in context.Countries select m;
			ddlCountry.DataValueField = "countrycode";
			ddlCountry.DataTextField = "CountryName";
			ddlCountry.DataSource = query;
			ddlCountry.DataBind();

		}


		[WebMethod]
		public static void Display()
		{
       
        

		}

		protected void SbmtBttnId_Click(object sender, EventArgs e)
		{
			#region InsertRecord

			Insert();
				#endregion

				

		}

		private void Insert()
		{
			var obj = new YogyataWebservices();

			var result = obj.InsertRecord(NameTxt.Text.Trim(), EmailIdTxt.Text.Trim(), txtphNumb.Text.Trim(), txtAddress.Text.Trim(), ddlCountry.SelectedValue, CommentTxt.Text.Trim());

			if (result == 1)
			{

				lblmssg.Visible = true;
				lblmssg.Text = obj.RecordInserted();

			}
			else
			{

				lblmssg.Visible = true;
				lblmssg.Text = obj.HelloWorld();
			}   
		}

		
	}
}